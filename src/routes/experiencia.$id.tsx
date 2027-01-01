import { createFileRoute, Link, ClientOnly, notFound } from "@tanstack/react-router";
import { useState, useEffect, lazy, Suspense, useMemo } from "react";
import {
  MapPin,
  Heart,
  Share2,
  ArrowLeft,
  Clock,
  ShieldCheck,
  ArrowRight,
  CalendarDays,
  Minus,
  Plus,
  ExternalLink,
  MessageCircle,
  Phone,
} from "lucide-react";
import { toast } from "sonner";
import { bookingCode, whatsappLink } from "@/lib/booking";
import {
  dateLabel,
  durationLabel,
  priceLabel,
  priceUnit,
  type Experience,
  type ExperienceDate,
} from "@/lib/catalog";
import { getListings, listingsStaleTime } from "@/lib/public-listings";
import { track } from "@/lib/tracking";
import { useSession } from "@/components/bruma/session";
import { ExperienceVisual } from "@/components/bruma/experience-visual";
import { ExperienceCard } from "@/components/bruma/experience-card";
const ExperienceMap = lazy(() => import("@/components/bruma/experience-map"));
export const Route = createFileRoute("/experiencia/$id")({
  loader: async ({ params }) => {
    const { items, failed } = await getListings();
    // Si la base no responde, es un error nuestro. Un 404 haría que Google borre la página.
    if (failed) throw new Error("No se pudo leer la experiencia");
    const item = items.find((x) => x.id === params.id);
    if (!item) throw notFound();
    const related = items
      .filter(
        (e) => e.id !== item.id && (e.location === item.location || e.category === item.category),
      )
      .slice(0, 3);
    return { item, related };
  },
  staleTime: listingsStaleTime,
  head: ({ loaderData }) => {
    const item = loaderData?.item;
    const title = item ? `${item.name} · Bruma` : "Descubrí una experiencia · Bruma";
    const description = item
      ? `${item.venue.name}, ${item.location}. ${item.description.slice(0, 120)}`
      : "Experiencias especiales del este uruguayo.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(item?.photos[0] ? [{ property: "og:image", content: item.photos[0].url }] : []),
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
      <p>No encontramos esta experiencia. Puede que haya terminado o que el enlace esté mal.</p>
      <Link to="/explorar" className="button button-primary">
        Explorar experiencias <ArrowRight size={17} />
      </Link>
    </main>
  );
}
function Detail() {
  const { item, related } = Route.useLoaderData();
  const { favorites, toggleFavorite } = useSession();
  const mapItems = useMemo(() => [item], [item]);
  const saved = favorites.includes(item.id);
  // Se avisa desde el navegador, así no cuentan los robots que solo leen el HTML.
  useEffect(() => track({ type: "experience_view", slug: item.id }), [item.id]);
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
            <MapPin size={14} /> {item.venue.name} · {item.location}
          </p>
        </div>
        <div className="detail-actions">
          <button
            className="button button-outline"
            onClick={() => toggleFavorite(item.id)}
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
      {item.photos.length > 0 ? (
        // Se desliza con el dedo. tabIndex permite recorrerlas también con el teclado.
        <div className="detail-photos" role="region" aria-label="Fotos" tabIndex={0}>
          {item.photos.map((photo, i) => (
            <figure key={photo.url}>
              <img src={photo.url} alt={photo.alt} loading={i ? "lazy" : "eager"} />
              <figcaption>Foto: {photo.credit}</figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="detail-visual">
          <ExperienceVisual item={item} />
        </div>
      )}
      <div className="detail-body">
        <div className="detail-information">
          <div className="experience-facts">
            {item.durationMin && (
              <span>
                <Clock size={19} />
                {durationLabel(item.durationMin)}
              </span>
            )}
            <span>
              <CalendarDays size={19} />
              {item.dates[0]
                ? item.dates.length > 1
                  ? "Varias fechas"
                  : `${dateLabel(item.dates[0].date)} · ${item.dates[0].time} h`
                : "Fecha a coordinar"}
            </span>
          </div>
          <section className="detail-section">
            <h2>El plan, en pocas palabras.</h2>
            <p className="detail-description">{item.description}</p>
          </section>
          <section className="detail-section">
            <h2>Quién lo ofrece</h2>
            <div className="host-profile">
              <div>{item.venue.name.charAt(0)}</div>
              <section>
                <h3>{item.venue.name}</h3>
                {item.venue.website && (
                  <a href={item.venue.website} target="_blank" rel="noopener noreferrer">
                    Página web <ExternalLink size={13} />
                  </a>
                )}
                {item.venue.instagram && (
                  <a
                    href={`https://www.instagram.com/${encodeURIComponent(item.venue.instagram)}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    @{item.venue.instagram} <ExternalLink size={13} />
                  </a>
                )}
              </section>
            </div>
          </section>
          <section className="detail-section">
            <h2>Dónde es</h2>
            <p className="location-text">
              <MapPin size={15} />
              {[item.venue.address, item.location, "Uruguay"].filter(Boolean).join(", ")}
            </p>
            <ClientOnly fallback={<div className="map-placeholder">Preparando el mapa…</div>}>
              <Suspense fallback={<div className="map-placeholder">Preparando el mapa…</div>}>
                <ExperienceMap items={mapItems} />
              </Suspense>
            </ClientOnly>
            {item.approximate && (
              <p className="detail-map-note">
                El marcador indica la localidad, no la dirección exacta.
              </p>
            )}
          </section>
        </div>
        <BookingPanel item={item} key={item.id} />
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
    </main>
  );
}

const whenLabel = (x: ExperienceDate) => `${dateLabel(x.date)} · ${x.time} h`;

function BookingPanel({ item }: { item: Experience }) {
  const [selected, setSelected] = useState(0);
  const [guests, setGuests] = useState(2);
  // El código sale al azar. Se crea en el navegador para que no difiera del que armó el servidor.
  const [code, setCode] = useState("");
  useEffect(() => setCode(bookingCode()), []);
  const unit = priceUnit(item);
  const trackClick = () => track({ type: "booking_click", slug: item.id });
  const byWhatsapp = item.bookingMethod === "whatsapp";
  return (
    <aside className="booking-panel">
      <span className="eyebrow">TU PRÓXIMO BUEN MOMENTO</span>
      <div className="booking-price">
        {item.priceType === "from" && <span>Desde</span>}
        <b>{priceLabel(item)}</b>
        {unit && <span>{unit}</span>}
      </div>
      {byWhatsapp ? (
        <>
          {item.dates.length > 0 && (
            <label className="form-field">
              Fecha y hora
              <select value={selected} onChange={(e) => setSelected(Number(e.target.value))}>
                {item.dates.map((x, i) => (
                  <option key={`${x.date} ${x.time}`} value={i}>
                    {whenLabel(x)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="guest-control">
            <span>Personas</span>
            <div>
              <button
                aria-label="Quitar una persona"
                disabled={guests <= 1}
                onClick={() => setGuests(guests - 1)}
              >
                <Minus size={15} />
              </button>
              <b>{guests}</b>
              <button
                aria-label="Agregar una persona"
                disabled={guests >= 30}
                onClick={() => setGuests(guests + 1)}
              >
                <Plus size={15} />
              </button>
            </div>
          </div>
          <a
            className="button button-primary"
            href={whatsappLink(item, { when: item.dates[selected] ?? null, guests, code })}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              track({ type: "booking_click", slug: item.id, ...(code ? { code } : {}) })
            }
          >
            <MessageCircle size={16} /> Consultar por WhatsApp
          </a>
          <p className="booking-note">
            Se abre WhatsApp con el mensaje escrito. El establecimiento te confirma el lugar.
          </p>
        </>
      ) : (
        <>
          {item.dates.length > 0 && (
            <div className="booking-dates">
              <span>Próximas fechas</span>
              <ul>
                {item.dates.slice(0, 5).map((x) => (
                  <li key={`${x.date} ${x.time}`}>{whenLabel(x)}</li>
                ))}
              </ul>
            </div>
          )}
          {item.bookingMethod === "external_link" && item.bookingTarget && (
            <a
              className="button button-primary"
              href={item.bookingTarget}
              onClick={trackClick}
              target="_blank"
              rel="noopener noreferrer"
            >
              Reservar en su página <ExternalLink size={16} />
            </a>
          )}
          {item.bookingMethod === "phone" && item.bookingTarget && (
            <a
              className="button button-primary"
              href={`tel:${item.bookingTarget}`}
              onClick={trackClick}
            >
              <Phone size={16} /> Llamar al {item.bookingTarget}
            </a>
          )}
          {item.bookingMethod === "walk_in" && (
            <p className="booking-walk-in">No hace falta reservar.</p>
          )}
        </>
      )}
      <div className="booking-reassurance">
        <ShieldCheck size={14} />
        <span>
          Datos verificados el{" "}
          {new Date(item.verifiedAt).toLocaleDateString("es-UY", {
            timeZone: "America/Montevideo",
          })}
        </span>
      </div>
    </aside>
  );
}
