import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Utensils,
  Wine,
  Waves,
  TreePine,
  Sparkles,
  Sun,
  MapPin,
  Compass,
} from "lucide-react";
import { useRef } from "react";
import { images, upcomingExperiences } from "@/lib/catalog";
import { SearchBar } from "@/components/bruma/search-bar";
import { ExperienceCard } from "@/components/bruma/experience-card";
import { useReferenceData } from "@/lib/reference-data";
import { useSession } from "@/components/bruma/session";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bruma · Descubrí el este, a tu ritmo" },
      {
        name: "description",
        content:
          "Experiencias, gastronomía y encuentros en José Ignacio y el este uruguayo. Encontrá tu próximo plan con Bruma.",
      },
      { property: "og:title", content: "Bruma · El este, a tu ritmo" },
      {
        property: "og:description",
        content: "Descubrí experiencias especiales en la costa de Maldonado.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});
const shortcuts = [
  { name: "Todas las experiencias", category: "Todas", icon: Compass },
  { name: "Gastronomía", category: "Gastronomía", icon: Utensils },
  { name: "Bodegas y vinos", category: "Bodegas", icon: Wine },
  { name: "Naturaleza", category: "Naturaleza", icon: TreePine },
  { name: "Mar y aventura", category: "Náutica", icon: Waves },
  { name: "Eventos y sunsets", category: "Eventos", icon: Sun },
  { name: "Bienestar", category: "Bienestar", icon: Sparkles },
];
// Foto y frase de cada localidad. Una nueva en la base se muestra igual, con la foto general.
const destinations: Record<string, { photo: string; tagline: string }> = {
  "José Ignacio": { photo: images.coast, tagline: "NUESTRO PUNTO DE PARTIDA" },
  "La Barra": { photo: images.village, tagline: "EL RITMO DE LA COSTA" },
  Manantiales: { photo: images.sunset, tagline: "ESPÍRITU DE PLAYA" },
  "Punta del Este": { photo: images.sailing, tagline: "UN CLÁSICO QUE SORPRENDE" },
  "Punta Ballena": { photo: images.coast, tagline: "DONDE CAE EL SOL" },
  Maldonado: { photo: images.village, tagline: "HISTORIA Y SABORES" },
  Piriápolis: { photo: images.sailing, tagline: "ENTRE CERROS Y MAR" },
  Garzón: { photo: images.vineyard, tagline: "EL CAMPO EN SU ESENCIA" },
};
function Home() {
  const { localities } = useReferenceData();
  const session = useSession();
  const items = upcomingExperiences(session.items);
  const rail = useRef<HTMLDivElement>(null);
  const upcoming = items
    .filter((e) => !e.recurring)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);
  return (
    <main>
      <section className="hero">
        <img
          className="hero-image"
          width="1792"
          height="1008"
          src={images.coast}
          alt="La costa de José Ignacio, entre el océano y las dunas"
          fetchPriority="high"
        />
        <div className="hero-shade" />
        <div className="hero-content">
          <span className="eyebrow hero-eyebrow">
            <span /> MALDONADO, URUGUAY <span />
          </span>
          <h1>
            Hay lugares.
            <br />Y hay <em>experiencias.</em>
          </h1>
          <p>
            Descubrí eso que hace único al este.
            <br className="mobile-break" /> Elegí tu próximo recuerdo.
          </p>
          <span className="hero-location">
            <MapPin size={14} /> José Ignacio, donde todo empieza
          </span>
        </div>
        <span className="hero-side">38° DE CALMA · INFINITAS POSIBILIDADES</span>
        <div className="hero-search">
          <SearchBar />
        </div>
      </section>
      <div className="container">
        <div className="category-shortcuts" aria-label="Categorías de experiencias">
          {shortcuts.map(({ name, category, icon: Icon }, i) => (
            <Link
              key={name}
              to="/explorar"
              search={{ category }}
              className={i === 0 ? "category-pill selected" : "category-pill"}
            >
              <Icon size={17} strokeWidth={1.6} />
              {name}
            </Link>
          ))}
        </div>
        <section className="region-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">UN DESTINO, MUCHAS FORMAS DE VIVIRLO</span>
              <h2>
                Descubrí la región<span className="heading-dot">.</span>
              </h2>
              <p>Cada lugar tiene su encanto. Encontrá el tuyo.</p>
            </div>
            <div className="rail-controls">
              <button
                className="round-button"
                aria-label="Localidades anteriores"
                onClick={() => rail.current?.scrollBy({ left: -580, behavior: "smooth" })}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className="round-button"
                aria-label="Más localidades"
                onClick={() => rail.current?.scrollBy({ left: 580, behavior: "smooth" })}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
          <div className="destination-rail" ref={rail}>
            {localities.map(({ name }) => (
              <Link
                key={name}
                to="/explorar"
                search={{ location: name }}
                className="destination-card"
              >
                <img
                  src={destinations[name]?.photo ?? images.coast}
                  alt={`Descubrí ${name}`}
                  loading="lazy"
                  style={{ objectPosition: name === "José Ignacio" ? "65% center" : "center" }}
                />
                <span className="destination-shade" />
                <div>
                  <span>{destinations[name]?.tagline}</span>
                  <h3>{name}</h3>
                </div>
                <span className="destination-arrow">
                  <ArrowUpRight size={19} />
                </span>
              </Link>
            ))}
          </div>
        </section>
        <section className="events-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">AGENDÁ UN BUEN MOMENTO</span>
              <h2>
                Próximos eventos<span className="heading-dot">.</span>
              </h2>
              <p>Lo que está por pasar, y no te querés perder.</p>
            </div>
            <Link className="text-link" to="/explorar" search={{ category: "Eventos" }}>
              Ver todos los eventos <ArrowRight size={17} />
            </Link>
          </div>
          <div className="experience-grid">
            {upcoming.map((e) => (
              <ExperienceCard item={e} key={e.id} event />
            ))}
          </div>
        </section>
      </div>
      <section className="featured-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">SELECCIONADAS PARA VOS</span>
              <h2>
                Experiencias que dejan huella<span className="heading-dot">.</span>
              </h2>
              <p>Lugares especiales. Anfitriones locales. Recuerdos para siempre.</p>
            </div>
            <Link className="text-link" to="/explorar">
              Explorar todas <ArrowRight size={17} />
            </Link>
          </div>
          <div className="experience-grid">
            {items
              .filter((e) => e.featured)
              .slice(0, 3)
              .map((e) => (
                <ExperienceCard item={e} key={e.id} />
              ))}
          </div>
        </div>
      </section>
      <section className="host-banner container">
        <div className="host-icon">
          <Sun size={39} strokeWidth={1} />
        </div>
        <div>
          <span className="eyebrow">EL ESTE SE VIVE ENTRE TODOS</span>
          <h2>Tu experiencia merece ser descubierta.</h2>
          <p>¿Tenés un restaurante, una bodega o un plan especial? Sumate a Bruma.</p>
        </div>
        <Link to="/publicar" className="button button-outline">
          Publicar mi experiencia <ArrowUpRight size={17} />
        </Link>
      </section>
    </main>
  );
}
