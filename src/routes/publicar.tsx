import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ImagePlus,
  MapPin,
  Info,
  CheckCircle2,
  Check,
  Eye,
  X,
  CalendarDays,
} from "lucide-react";
import { images, priceLabel, dateLabel, type Experience } from "@/lib/catalog";
import { validatePublication, validatePhotos, type PublicationInput } from "@/lib/publication";
import { useReferenceData } from "@/lib/reference-data";
import { useSession } from "@/components/bruma/session";
export const Route = createFileRoute("/publicar")({
  head: () => ({
    meta: [
      { title: "Publicá tu experiencia · Bruma" },
      {
        name: "description",
        content:
          "Mostrá tu restaurante, bodega o actividad a quienes visitan el este. Probá el panel de publicación de Bruma.",
      },
      { property: "og:title", content: "Tu experiencia merece ser descubierta · Bruma" },
      {
        property: "og:description",
        content: "Un espacio para los anfitriones y establecimientos de Maldonado.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Publish,
});
const initial: PublicationInput = {
  venue: "",
  name: "",
  category: "Gastronomía",
  location: "José Ignacio",
  description: "",
  date: "2027-01-05",
  time: "18:00",
  price: "",
  capacity: "8",
  url: "",
};
function Publish() {
  const { localities, categories } = useReferenceData();
  const [form, setForm] = useState<PublicationInput>(initial);
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoError, setPhotoError] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [publishedId, setPublishedId] = useState("");
  const { publish } = useSession();
  const change = (key: keyof PublicationInput, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));
  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const error = validatePhotos(files);
    setPhotoError(error);
    if (error) {
      e.target.value = "";
      return;
    }
    setLoading(true);
    try {
      const previews = await Promise.all(
        files.map(
          (file) =>
            new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () =>
                typeof reader.result === "string"
                  ? resolve(reader.result)
                  : reject(new Error("No se pudo leer la imagen"));
              reader.onerror = () => reject(new Error("No se pudo leer la imagen"));
              reader.readAsDataURL(file);
            }),
        ),
      );
      setPhotos(previews);
    } catch {
      setPhotoError("No pudimos leer las fotografías. Probá con otros archivos.");
    } finally {
      setLoading(false);
    }
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const issues = validatePublication(form);
    if (issues.length) {
      setErrors(issues);
      return;
    }
    const id = `demo-${crypto.randomUUID().slice(0, 8)}`;
    const center = localities.find((x) => x.name === form.location) ?? localities[0]!;
    const image = photos[0] ?? images.dining;
    const item: Experience = {
      id,
      venue: form.venue.trim(),
      name: form.name.trim(),
      category: form.category,
      location: form.location,
      description: form.description.trim(),
      date: form.date,
      time: form.time,
      price: Number(form.price),
      capacity: Number(form.capacity),
      image,
      gallery: photos.length ? photos : [image, images.coast, images.village],
      recurring: false,
      featured: false,
      duration: "2 horas",
      rating: 5,
      reviews: 0,
      includes: ["Acompañamiento de un anfitrión local", "Una experiencia para descubrir el este"],
      lat: center.lat,
      lng: center.lng,
      ...(form.url.trim() ? { externalUrl: form.url.trim() } : {}),
    };
    publish(item);
    setPublishedId(id);
    setErrors([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  if (publishedId)
    return (
      <main className="container publication-success">
        <CheckCircle2 size={56} strokeWidth={1} />
        <span className="eyebrow">LISTA PARA SER DESCUBIERTA</span>
        <h1>Tu experiencia ya es parte de Bruma.</h1>
        <p>
          La publicación de prueba está visible en el catálogo durante esta visita. Al recargar la
          página, los datos de demostración se restablecen. No se publicó en un servicio real ni se
          enviaron fotografías.
        </p>
        <div>
          <Link
            to="/experiencia/$id"
            params={{ id: publishedId }}
            className="button button-primary"
          >
            Ver mi experiencia <ArrowUpRight size={17} />
          </Link>
          <Link to="/explorar" className="button button-outline">
            Ir al catálogo <ArrowRight size={17} />
          </Link>
        </div>
        <button
          className="text-button"
          onClick={() => {
            setPublishedId("");
            setForm(initial);
            setPhotos([]);
          }}
        >
          Publicar otra experiencia
        </button>
      </main>
    );
  return (
    <main className="publish-page container">
      <div className="publish-intro">
        <span className="eyebrow">PARA QUIENES HACEN ÚNICO AL ESTE</span>
        <h1>
          Tu experiencia.
          <br />
          <em>Su próximo recuerdo.</em>
        </h1>
        <p>Compartí lo que hacés con quienes están buscando algo especial.</p>
      </div>
      <div className="demo-banner">
        <Info size={19} />
        <p>
          <b>Estás probando el panel de establecimientos.</b> No necesitás una cuenta. La
          publicación es de demostración y solo dura esta visita.
        </p>
      </div>
      <div className="publish-layout">
        <form onSubmit={submit} className="publication-form">
          <section>
            <div className="form-section-title">
              <span>01</span>
              <div>
                <h2>Contanos sobre tu experiencia</h2>
                <p>Un buen plan empieza con una buena historia.</p>
              </div>
            </div>
            <label className="form-field">
              Nombre del establecimiento *
              <input
                value={form.venue}
                onChange={(e) => change("venue", e.target.value)}
                placeholder="Ej.: Bodega, restaurante o nombre del operador"
                required
                maxLength={100}
              />
            </label>
            <label className="form-field">
              Nombre de la experiencia *
              <input
                value={form.name}
                onChange={(e) => change("name", e.target.value)}
                placeholder="Ej.: Una tarde de sabores entre viñedos"
                required
                maxLength={100}
              />
            </label>
            <div className="form-row">
              <label className="form-field">
                Categoría
                <select value={form.category} onChange={(e) => change("category", e.target.value)}>
                  {categories.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <label className="form-field">
                Localidad
                <select value={form.location} onChange={(e) => change("location", e.target.value)}>
                  {localities.map(({ name: x }) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="form-field">
              Descripción *
              <textarea
                required
                value={form.description}
                onChange={(e) => change("description", e.target.value)}
                placeholder="¿Qué van a vivir tus visitantes? Contá qué hace especial a tu propuesta."
                rows={5}
                maxLength={2500}
              />
              <small>{form.description.length} / 2.500 caracteres</small>
            </label>
          </section>
          <section>
            <div className="form-section-title">
              <span>02</span>
              <div>
                <h2>Mostrá ese lugar especial</h2>
                <p>Las imágenes invitan a vivir la experiencia.</p>
              </div>
            </div>
            <label className="photo-upload">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={upload}
                aria-label="Fotografías de la experiencia"
              />
              <ImagePlus size={32} strokeWidth={1.2} />
              <b>{loading ? "Preparando las fotografías…" : "Seleccioná tus fotografías"}</b>
              <span>Hasta 5 archivos JPG, PNG o WebP · 5 MB por foto</span>
              <small>Solo se leen en tu navegador; no se envían a ningún servicio.</small>
            </label>
            {photoError && (
              <p role="alert" className="form-error">
                {photoError}
              </p>
            )}
            {photos.length > 0 && (
              <div className="upload-previews">
                {photos.map((src, i) => (
                  <div key={i}>
                    <img src={src} alt={`Fotografía seleccionada ${i + 1}`} />
                    <button
                      type="button"
                      aria-label={`Quitar fotografía ${i + 1}`}
                      onClick={() => setPhotos((prev) => prev.filter((_, index) => index !== i))}
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <p className="photo-fallback-note">
              Sin fotos seleccionadas, la prueba usará una imagen ilustrativa de Bruma.
            </p>
          </section>
          <section>
            <div className="form-section-title">
              <span>03</span>
              <div>
                <h2>Definí los detalles del encuentro</h2>
                <p>Cuándo, cuántos y todo lo que necesitan saber.</p>
              </div>
            </div>
            <div className="form-row">
              <label className="form-field">
                Fecha del evento *
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => change("date", e.target.value)}
                />
              </label>
              <label className="form-field">
                Horario *
                <input
                  type="time"
                  required
                  value={form.time}
                  onChange={(e) => change("time", e.target.value)}
                />
              </label>
            </div>
            <div className="form-row">
              <label className="form-field">
                Precio por persona (UYU) *
                <input
                  type="number"
                  required
                  min="0"
                  step="1"
                  value={form.price}
                  onChange={(e) => change("price", e.target.value)}
                  placeholder="0 para una experiencia gratis"
                />
              </label>
              <label className="form-field">
                Capacidad *
                <input
                  type="number"
                  required
                  min="1"
                  max="8"
                  step="1"
                  value={form.capacity}
                  onChange={(e) => change("capacity", e.target.value)}
                />
                <small>Entre 1 y 8 personas en esta demostración.</small>
              </label>
            </div>
            <label className="form-field">
              Enlace externo de reservas (opcional)
              <input
                type="url"
                value={form.url}
                onChange={(e) => change("url", e.target.value)}
                placeholder="https://tu-establecimiento.com/reservas"
              />
              <small>Se mostrará como enlace al sitio del establecimiento.</small>
            </label>
          </section>
          {errors.length > 0 && (
            <div className="form-error" role="alert">
              {errors.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </div>
          )}
          <label className="demo-consent">
            <input type="checkbox" required />
            Entiendo que esta publicación es una demostración.
          </label>
          <button className="button button-primary publish-submit" disabled={loading} type="submit">
            Publicar experiencia de prueba <ArrowUpRight size={17} />
          </button>
          <p className="form-footnote">No se requiere autenticación. No se realizan cobros.</p>
        </form>
        <aside className="publication-preview">
          <div className="preview-heading">
            <Eye size={16} /> Así se verá tu experiencia <span>VISTA PREVIA</span>
          </div>
          <article className="preview-card">
            <div className="card-photo">
              <img src={photos[0] ?? images.dining} alt="Vista previa de la publicación" />
              <span className="category-tag">{form.category}</span>
            </div>
            <div className="preview-body">
              <p className="card-meta">
                <span>
                  <MapPin size={13} />
                  {form.location}
                </span>
              </p>
              <h2>{form.name || "Tu próxima experiencia especial"}</h2>
              <p className="card-venue">{form.venue || "El nombre de tu establecimiento"}</p>
              <p className="preview-description">
                {form.description ||
                  "La historia de tu experiencia se verá acá. Dale a tus visitantes un motivo para descubrirte."}
              </p>
              <p className="card-time">
                <CalendarDays size={14} />
                {dateLabel(form.date)} · {form.time} h
              </p>
              <div className="card-bottom">
                <span>
                  <small>Desde </small>
                  <b>{priceLabel(Number(form.price) || 0)}</b>
                  <small> / persona</small>
                </span>
                <ArrowUpRight size={18} />
              </div>
            </div>
          </article>
          <div className="preview-tips">
            <span className="eyebrow">UNOS PEQUEÑOS CONSEJOS</span>
            <p>
              <Check size={15} />
              Elegí un nombre que invite a vivir el momento.
            </p>
            <p>
              <Check size={15} />
              Usá fotos luminosas y de tu establecimiento.
            </p>
            <p>
              <Check size={15} />
              Contá lo que hace única a tu propuesta.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
