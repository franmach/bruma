import { createFileRoute, ClientOnly, useRouter } from "@tanstack/react-router";
import { lazy, Suspense, useMemo, useState } from "react";
import {
  ChevronDown,
  LayoutGrid,
  Map,
  SlidersHorizontal,
  X,
  Search,
  Heart,
  MapPin,
} from "lucide-react";
import { searchSchema, filterExperiences } from "@/lib/catalog";
import { getListings, listingsStaleTime } from "@/lib/public-listings";
import { useReferenceData } from "@/lib/reference-data";
import { ExperienceCard } from "@/components/bruma/experience-card";
import { DatePicker } from "@/components/bruma/search-bar";
import { useSession } from "@/components/bruma/session";
const ExperienceMap = lazy(() => import("@/components/bruma/experience-map"));
export const Route = createFileRoute("/explorar")({
  validateSearch: searchSchema,
  loader: () => getListings(),
  staleTime: listingsStaleTime,
  head: () => ({
    meta: [
      { title: "Explorá experiencias · Bruma" },
      {
        name: "description",
        content:
          "Encontrá tu próximo plan en Maldonado. Filtrá por fecha, localidad, categoría y precio, o explorá el mapa.",
      },
      { property: "og:title", content: "Explorá el este con Bruma" },
      {
        property: "og:description",
        content: "Un mapa de experiencias, sabores y encuentros para disfrutar Uruguay.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Explore,
});
function Explore() {
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  const router = useRouter();
  const { localities, categories } = useReferenceData();
  const { items, failed } = Route.useLoaderData();
  const { favorites } = useSession();
  const results = useMemo(
    () => filterExperiences(items, filters, favorites),
    [items, filters, favorites],
  );
  // En el teléfono solo se ven localidad y fecha. El contador avisa que hay otros filtros puestos.
  const [moreOpen, setMoreOpen] = useState(false);
  const hiddenActive = [
    filters.q,
    filters.category && filters.category !== "Todas",
    filters.level !== undefined,
    filters.saved,
  ].filter(Boolean).length;
  const update = (patch: Partial<typeof filters>) => {
    void navigate({ to: "/explorar", search: (prev) => ({ ...prev, ...patch }), replace: true });
  };
  return (
    <main className="explore-page container">
      <div className="explore-title">
        <span className="eyebrow">TU PRÓXIMO RECUERDO EMPIEZA ACÁ</span>
        <h1>
          {filters.saved
            ? "Tus experiencias guardadas"
            : filters.location && filters.location !== "Todas las localidades"
              ? `Descubrí ${filters.location}`
              : "El este tiene un plan para vos"}
          <span className="heading-dot">.</span>
        </h1>
        <p>
          {filters.saved
            ? "Esos lugares a los que querés volver. Tus favoritos se guardan durante esta visita."
            : "Elegí un lugar, encontrá tu momento y dejate sorprender."}
        </p>
      </div>
      <div className="explore-layout">
        <aside className="filter-panel">
          <div className="filter-heading">
            <h2>
              <SlidersHorizontal size={18} /> Afiná tu búsqueda
            </h2>
            <button
              className="text-button"
              onClick={() => void navigate({ to: "/explorar", search: {} })}
            >
              Limpiar
            </button>
          </div>
          <label className="form-field">
            Localidad
            <select
              value={filters.location ?? "Todas las localidades"}
              onChange={(e) => update({ location: e.target.value })}
            >
              <option>Todas las localidades</option>
              {localities.map(({ name: x }) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <div className="form-field">
            <span>Fecha</span>
            <DatePicker value={filters.date ?? ""} onChange={(date) => update({ date })} />
          </div>
          <button
            type="button"
            className="more-filters-toggle"
            aria-expanded={moreOpen}
            aria-controls="more-filters"
            onClick={() => setMoreOpen(!moreOpen)}
          >
            {moreOpen ? "Ver menos filtros" : "Más filtros"}
            {hiddenActive > 0 && <span>{hiddenActive}</span>}
            <ChevronDown size={14} />
          </button>
          <div id="more-filters" className={`more-filters ${moreOpen ? "is-open" : ""}`}>
            <label className="form-field">
              Buscá una experiencia
              <div className="input-icon">
                <Search size={16} />
                <input
                  aria-label="Buscar por nombre"
                  value={filters.q ?? ""}
                  placeholder="Un lugar, un sabor, un plan…"
                  onChange={(e) => update({ q: e.target.value })}
                />
              </div>
            </label>
            <div className="filter-category">
              <span className="field-label">¿Qué te inspira?</span>
              {["Todas", ...categories].map((x) => (
                <label key={x}>
                  <input
                    type="radio"
                    name="category"
                    checked={(filters.category ?? "Todas") === x}
                    onChange={() => update({ category: x })}
                  />
                  <span>{x === "Todas" ? "Todas las experiencias" : x}</span>
                  <small>{items.filter((e) => x === "Todas" || e.category === x).length}</small>
                </label>
              ))}
            </div>
            <label className="form-field price-filter">
              Nivel de precio
              <select
                value={filters.level ?? ""}
                onChange={(e) =>
                  update({ level: e.target.value ? Number(e.target.value) : undefined })
                }
              >
                <option value="">Todos los precios</option>
                <option value="0">Gratis</option>
                <option value="1">Económico</option>
                <option value="2">Hasta precio medio</option>
                <option value="3">Hasta precio alto</option>
              </select>
            </label>
            <button
              className={`saved-filter ${filters.saved ? "selected" : ""}`}
              aria-pressed={!!filters.saved}
              onClick={() => update({ saved: !filters.saved })}
            >
              <Heart size={16} /> Solo mis favoritos <span>{favorites.length}</span>
            </button>
          </div>
        </aside>
        <section className="results-section">
          <div className="results-toolbar">
            <span aria-live="polite">
              <b>{results.length}</b> {results.length === 1 ? "experiencia" : "experiencias"} para
              descubrir
            </span>
            <div className="results-controls">
              <select
                aria-label="Ordenar experiencias"
                value={filters.sort ?? "fecha"}
                onChange={(e) => update({ sort: e.target.value })}
              >
                <option value="fecha">Por fecha</option>
                <option value="distancia">Distancia desde José Ignacio</option>
                <option value="precio">Menor precio</option>
              </select>
              <div className="view-toggle">
                <button
                  aria-label="Vista de lista"
                  aria-pressed={filters.view !== "mapa"}
                  className={filters.view !== "mapa" ? "selected" : ""}
                  onClick={() => update({ view: "lista" })}
                >
                  <LayoutGrid size={16} />
                  <span>Lista</span>
                </button>
                <button
                  aria-label="Vista de mapa"
                  aria-pressed={filters.view === "mapa"}
                  className={filters.view === "mapa" ? "selected" : ""}
                  onClick={() => update({ view: "mapa" })}
                >
                  <Map size={16} />
                  <span>Mapa</span>
                </button>
              </div>
            </div>
          </div>
          {(filters.location || filters.category || filters.date || filters.saved) && (
            <div className="active-filters">
              {filters.location && (
                <button onClick={() => update({ location: "" })}>
                  {filters.location}
                  <X size={12} />
                </button>
              )}
              {filters.category && filters.category !== "Todas" && (
                <button onClick={() => update({ category: "" })}>
                  {filters.category}
                  <X size={12} />
                </button>
              )}
              {filters.date && (
                <button onClick={() => update({ date: "" })}>
                  {filters.date}
                  <X size={12} />
                </button>
              )}
              {filters.saved && (
                <button onClick={() => update({ saved: false })}>
                  Mis favoritos
                  <X size={12} />
                </button>
              )}
            </div>
          )}
          {results.length === 0 ? (
            <div className="empty-state">
              <MapPin size={35} strokeWidth={1} />
              <h2>
                {failed
                  ? "No pudimos cargar las experiencias."
                  : items.length
                    ? "Hay otros caminos por descubrir."
                    : "Estamos sumando las primeras experiencias."}
              </h2>
              <p>
                {failed
                  ? "Es un problema nuestro. Probá de nuevo en un momento."
                  : items.length
                    ? "No encontramos experiencias con esta combinación. Probá otra fecha o ampliá tu búsqueda."
                    : "Volvé pronto para encontrar tu próximo plan."}
              </p>
              {failed ? (
                <button className="button button-primary" onClick={() => void router.invalidate()}>
                  Volver a intentar
                </button>
              ) : (
                items.length > 0 && (
                  <button
                    className="button button-primary"
                    onClick={() => void navigate({ to: "/explorar", search: {} })}
                  >
                    Ver todas las experiencias
                  </button>
                )
              )}
            </div>
          ) : filters.view === "mapa" ? (
            <ClientOnly fallback={<div className="map-placeholder">Preparando el mapa…</div>}>
              <Suspense fallback={<div className="map-placeholder">Preparando el mapa…</div>}>
                <ExperienceMap items={results} />
              </Suspense>
            </ClientOnly>
          ) : (
            <div className="explore-grid">
              {results.map((e) => (
                <ExperienceCard item={e} key={e.id} />
              ))}
            </div>
          )}
          {filters.sort === "distancia" && (
            <p className="filter-note">
              Distancia aproximada en línea recta desde el centro de José Ignacio; no utiliza tu
              ubicación.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
