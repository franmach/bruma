import { createFileRoute, Link, ClientOnly, notFound } from "@tanstack/react-router";
import { useState, lazy, Suspense, useMemo } from "react";
import {
  MapPin,
  Star,
  Heart,
  Share2,
  ArrowLeft,
  Clock,
  Users,
  Check,
  ShieldCheck,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  CalendarDays,
  CheckCircle2,
  Minus,
  Plus,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import {
  experiences,
  availableOn,
  bookingTotal,
  dateLabel,
  priceLabel,
  todayInUruguay,
  upcomingExperiences,
  type Experience,
} from "@/lib/catalog";
import { useSession } from "@/components/bruma/session";
import { DatePicker } from "@/components/bruma/search-bar";
import { ExperienceCard } from "@/components/bruma/experience-card";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
const ExperienceMap = lazy(() => import("@/components/bruma/experience-map"));
export const Route = createFileRoute("/experiencia/$id")({
  // notFound() hace que el servidor responda 404. Las publicaciones de prueba ("demo-…") solo
  // existen en el navegador de quien las creó, así que el servidor no puede saber si son válidas.
  loader: ({ params }) => {
    if (!params.id.startsWith("demo-") && !experiences.some((x) => x.id === params.id)) {
      throw notFound();
    }
  },
  head: ({ params }) => {
    const item = experiences.find((x) => x.id === params.id);
    const title = item ? `${item.name} · Bruma` : "Descubrí una experiencia · Bruma";
    const description = item
      ? `${item.venue}, ${item.location}. Descubrí los detalles y probá una reserva de demostración.`
      : "Experiencias especiales del este uruguayo.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Detail,
  notFoundComponent: MissingExperience,
});
function MissingExperience() {
  return (
    <main className="container missing-experience">
      <MapPin size={35} />
      <h1>Este plan se tomó una pausa.</h1>
      <p>
        No encontramos esta experiencia. Si era una publicación de prueba, recordá que solo está
        disponible durante la visita en que la creaste.
      </p>
      <Link to="/explorar" className="button button-primary">
        Explorar experiencias <ArrowRight size={17} />
      </Link>
    </main>
  );
}
function Detail() {
  const { id } = Route.useParams();
  const { items, favorites, toggleFavorite } = useSession();
  const item = items.find((x) => x.id === id);
  const [gallery, setGallery] = useState<number | null>(null);
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(2);
  const [booking, setBooking] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [time, setTime] = useState("");
  const mapItems = useMemo(() => (item ? [item] : []), [item]);
  if (!item) return <MissingExperience />;
  const selectedDate = date || item.date;
  const available = selectedDate >= todayInUruguay() && availableOn(item, selectedDate);
  const related = upcomingExperiences(items)
    .filter((e) => e.id !== id && (e.location === item.location || e.category === item.category))
    .slice(0, 3);
  const saved = favorites.includes(id);
  const total = bookingTotal(item.price, guests);
  return (
    <main className="detail-page container">
      <div className="detail-topline">
        <Link to="/explorar" className="text-link">
          <ArrowLeft size={14} /> Volver a explorar
        </Link>
        <span>EXPERIENCIAS DEL ESTE</span>
      </div>
      <div className="detail-title">
        <div>
          <span className="eyebrow">
            {item.category.toLocaleUpperCase("es")} · {item.location.toLocaleUpperCase("es")}
          </span>
          <h1>{item.name}</h1>
          <p>
            <MapPin size={14} /> {item.venue} · {item.location}
            <span>·</span>
            <Star size={13} fill="currentColor" /> {item.rating}{" "}
            <small>({item.reviews} reseñas de demostración)</small>
          </p>
        </div>
        <div className="detail-actions">
          <button
            className="button button-outline"
            onClick={() => toggleFavorite(id)}
            aria-pressed={saved}
          >
            <Heart size={16} fill={saved ? "currentColor" : "none"} />
            {saved ? "Guardada" : "Guardar"}
          </button>
          <button
            className="button button-outline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(window.location.href);
                toast.success("Enlace de la experiencia copiado");
              } catch {
                toast.error(
                  "No se pudo copiar. Podés copiar el enlace desde la barra del navegador.",
                );
              }
            }}
          >
            <Share2 size={16} />
            <span>Compartir</span>
          </button>
        </div>
      </div>
      <div className="detail-gallery">
        <button
          className="main-gallery-image"
          onClick={() => setGallery(0)}
          aria-label="Abrir fotografía principal"
        >
          <img src={item.image} alt={item.name} width="1472" height="1104" fetchPriority="high" />
        </button>
        <div className="secondary-gallery">
          {item.gallery.slice(1, 3).map((src, i) => (
            <button
              key={src + i}
              onClick={() => setGallery(i + 1)}
              aria-label={`Abrir fotografía ${i + 2}`}
            >
              <img src={src} alt={`${item.name}, fotografía ilustrativa ${i + 2}`} loading="lazy" />
            </button>
          ))}
        </div>
        <button className="gallery-button" onClick={() => setGallery(0)}>
          <ImageIcon size={15} /> Ver fotografías
        </button>
      </div>
      <div className="detail-body">
        <div className="detail-information">
          <div className="experience-facts">
            <span>
              <Clock size={19} />
              {item.duration}
            </span>
            <span>
              <Users size={19} />
              Hasta {item.capacity} personas
            </span>
            <span>
              <CalendarDays size={19} />
              {item.recurring ? "Varias fechas" : dateLabel(item.date)}
            </span>
          </div>
          <section className="detail-section">
            <span className="eyebrow">UN MOMENTO PARA DISFRUTAR</span>
            <h2>El plan, en pocas palabras.</h2>
            <p>{item.description}</p>
            <p>
              Esta propuesta es parte de nuestro catálogo de demostración. La fotografía es
              ilustrativa y no representa necesariamente al establecimiento. Todos los detalles y
              disponibilidades son ficticios.
            </p>
          </section>
          <section className="detail-section">
            <h2>¿Qué incluye?</h2>
            <ul className="includes-list">
              {item.includes.map((x) => (
                <li key={x}>
                  <Check size={17} />
                  {x}
                </li>
              ))}
            </ul>
          </section>
          <section className="detail-section">
            <h2>Tu anfitrión</h2>
            <div className="host-profile">
              <div>{item.venue.charAt(0)}</div>
              <section>
                <h3>{item.venue}</h3>
                <p>Un encuentro con los sabores y paisajes de {item.location}.</p>
                <span>Establecimiento de referencia · Publicación de demostración</span>
              </section>
            </div>
          </section>
          <section className="detail-section">
            <h2>Acá empieza la experiencia.</h2>
            <p className="location-text">
              <MapPin size={15} />
              {item.location}, Maldonado, Uruguay
            </p>
            <ClientOnly fallback={<div className="map-placeholder">Preparando el mapa…</div>}>
              <Suspense fallback={<div className="map-placeholder">Preparando el mapa…</div>}>
                <ExperienceMap items={mapItems} />
              </Suspense>
            </ClientOnly>
            <p className="detail-map-note">
              La ubicación del marcador es aproximada. No constituye la dirección real del
              establecimiento.
            </p>
          </section>
          <section className="detail-section useful-info">
            <h2>Antes de ir</h2>
            <p>
              Llegá 15 minutos antes. Las actividades al aire libre están sujetas al tiempo. En esta
              demostración no se aplican cargos, cancelaciones ni reservas reales.
            </p>
          </section>
        </div>
        <aside className="booking-panel">
          <span className="eyebrow">TU PRÓXIMO BUEN MOMENTO</span>
          <div className="booking-price">
            <b>{priceLabel(item.price)}</b>
            <span>{item.price === 0 ? "Experiencia sin costo" : "UYU / persona"}</span>
          </div>
          <div className="form-field">
            <span>Elegí tu fecha</span>
            <DatePicker value={selectedDate} onChange={setDate} />
          </div>
          <label className="form-field">
            Horario
            <select value={time || item.time} onChange={(e) => setTime(e.target.value)}>
              <option value={item.time}>{item.time} h</option>
              {item.recurring && <option value="19:00">19:00 h</option>}
            </select>
          </label>
          <div className="guest-control">
            <span>Personas</span>
            <div>
              <button
                aria-label="Quitar una persona"
                disabled={guests <= 1}
                onClick={() => setGuests(Math.max(1, guests - 1))}
              >
                <Minus size={15} />
              </button>
              <b>{guests}</b>
              <button
                aria-label="Agregar una persona"
                disabled={guests >= item.capacity}
                onClick={() => setGuests(Math.min(item.capacity, guests + 1))}
              >
                <Plus size={15} />
              </button>
            </div>
          </div>
          {!available && (
            <p className="unavailable-message" role="status">
              {!item.recurring && item.date < todayInUruguay()
                ? `Este evento ya pasó: fue el ${dateLabel(item.date)}.`
                : `No hay disponibilidad de demostración en esta fecha. ${
                    item.recurring
                      ? "Probá una fecha desde hoy hasta el 31 de marzo."
                      : `La experiencia es el ${dateLabel(item.date)}.`
                  }`}
            </p>
          )}
          <div className="booking-total">
            <span>
              Total para {guests} {guests === 1 ? "persona" : "personas"}
            </span>
            <b>{priceLabel(total)}</b>
          </div>
          <button
            className="button button-primary"
            disabled={!available}
            onClick={() => {
              setConfirmed(false);
              setBooking(true);
            }}
          >
            Consultar disponibilidad <ArrowRight size={16} />
          </button>
          <div className="booking-reassurance">
            <ShieldCheck size={14} />
            <span>Reserva simulada. No se realiza ningún cobro.</span>
          </div>
          {item.externalUrl && (
            <a
              href={item.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link external-booking"
            >
              Sitio del establecimiento <ExternalLink size={14} />
            </a>
          )}
          <p className="booking-note">
            Fechas y precios ficticios. No contactamos al establecimiento.
          </p>
        </aside>
      </div>
      {related.length > 0 && (
        <section className="related-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">SEGUÍ DESCUBRIENDO</span>
              <h2>
                También te puede gustar<span className="heading-dot">.</span>
              </h2>
            </div>
            <Link className="text-link" to="/explorar" search={{ location: item.location }}>
              Más en {item.location} <ArrowRight size={16} />
            </Link>
          </div>
          <div className="experience-grid">
            {related.map((e) => (
              <ExperienceCard item={e} key={e.id} />
            ))}
          </div>
        </section>
      )}
      <Dialog
        open={gallery !== null}
        onOpenChange={(v) => {
          if (!v) setGallery(null);
        }}
      >
        <DialogContent className="photo-dialog">
          <DialogTitle>{item.name}</DialogTitle>
          <DialogDescription>Fotografías ilustrativas de la experiencia.</DialogDescription>
          <div className="lightbox">
            <img
              src={item.gallery[gallery ?? 0] ?? item.image}
              alt={`${item.name}, fotografía ${(gallery ?? 0) + 1}`}
            />
            <button
              className="lightbox-prev"
              aria-label="Fotografía anterior"
              onClick={() =>
                setGallery((prev) => ((prev ?? 0) + item.gallery.length - 1) % item.gallery.length)
              }
            >
              <ChevronLeft />
            </button>
            <button
              className="lightbox-next"
              aria-label="Fotografía siguiente"
              onClick={() => setGallery((prev) => ((prev ?? 0) + 1) % item.gallery.length)}
            >
              <ChevronRight />
            </button>
          </div>
          <span className="gallery-count">
            {(gallery ?? 0) + 1} / {item.gallery.length}
          </span>
        </DialogContent>
      </Dialog>
      <Dialog open={booking} onOpenChange={setBooking}>
        <DialogContent className="booking-dialog">
          {confirmed ? (
            <>
              <CheckCircle2 className="confirmation-icon" size={44} strokeWidth={1.3} />
              <DialogTitle>¡Ya imaginamos tu próximo recuerdo!</DialogTitle>
              <DialogDescription>
                Tu reserva de demostración se completó. No se ha realizado una reserva real, enviado
                un correo ni cobrado ningún importe.
              </DialogDescription>
              <div className="confirmation-summary">
                <h3>{item.name}</h3>
                <p>
                  {dateLabel(selectedDate)} · {time || item.time} h
                </p>
                <p>
                  {guests} personas · {priceLabel(total)} UYU
                </p>
                <span>Referencia de prueba: BR-{id.toUpperCase().slice(0, 5)}-27</span>
              </div>
              <button className="button button-primary" onClick={() => setBooking(false)}>
                Seguir descubriendo <ArrowRight size={16} />
              </button>
            </>
          ) : (
            <>
              <span className="eyebrow">UN PASO MÁS CERCA</span>
              <DialogTitle>Probá tu reserva</DialogTitle>
              <DialogDescription>
                {item.name} · {dateLabel(selectedDate)} · {time || item.time} h · {guests} personas
              </DialogDescription>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (available && guests <= item.capacity) setConfirmed(true);
                }}
              >
                <label className="form-field">
                  Tu nombre
                  <input
                    required
                    name="guest-name"
                    autoComplete="name"
                    placeholder="¿Cómo te llamás?"
                    maxLength={80}
                  />
                </label>
                <label className="form-field">
                  Tu correo electrónico
                  <input
                    required
                    type="email"
                    name="guest-email"
                    autoComplete="email"
                    placeholder="nombre@ejemplo.com"
                    maxLength={150}
                  />
                </label>
                <div className="booking-total">
                  <span>Total simulado</span>
                  <b>{priceLabel(total)} UYU</b>
                </div>
                <label className="demo-consent">
                  <input type="checkbox" required />
                  Entiendo que es una prueba y no una reserva real.
                </label>
                <button type="submit" className="button button-primary">
                  Confirmar reserva de prueba <ArrowRight size={16} />
                </button>
                <p className="booking-note">Tus datos no se envían ni se guardan.</p>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
