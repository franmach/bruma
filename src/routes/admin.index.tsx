import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { listListings } from "@/lib/admin";
import { dateLabel } from "@/lib/catalog";
import { isStale, statusLabels, type ListingStatus } from "@/lib/listing";

export const Route = createFileRoute("/admin/")({
  loader: () => listListings(),
  // Sin copia guardada: después de guardar o archivar, la lista siempre muestra el estado actual.
  gcTime: 0,
  component: Listings,
});

const filters = [
  ["draft", "Borradores"],
  ["published", "Publicadas"],
  ["archived", "Archivadas"],
] as const;

function Listings() {
  const listings = Route.useLoaderData();
  const [status, setStatus] = useState<ListingStatus | "all">("all");
  const shown = listings.filter((x) => status === "all" || x.status === status);
  return (
    <>
      <div className="admin-heading">
        <h1>Fichas</h1>
        <Link to="/admin/ficha/$id" params={{ id: "nueva" }} className="button button-primary">
          Nueva ficha
        </Link>
      </div>
      <div className="admin-filters" role="group" aria-label="Filtrar por estado">
        <button type="button" aria-pressed={status === "all"} onClick={() => setStatus("all")}>
          Todas ({listings.length})
        </button>
        {filters.map(([x, label]) => (
          <button key={x} type="button" aria-pressed={status === x} onClick={() => setStatus(x)}>
            {label} ({listings.filter((item) => item.status === x).length})
          </button>
        ))}
      </div>
      {shown.length ? (
        <ul className="admin-list">
          {shown.map((x) => (
            <li key={x.id}>
              <Link to="/admin/ficha/$id" params={{ id: x.id }}>
                <span className="admin-list-title">
                  <b>{x.title}</b>
                  <span className={`admin-status is-${x.status}`}>{statusLabels[x.status]}</span>
                </span>
                <span>
                  {x.venues.name} · {x.localities.name}
                </span>
                <span>
                  {x.occurrences[0]
                    ? `Próxima fecha: ${dateLabel(x.occurrences[0].local_date)}`
                    : "Sin fechas próximas"}
                  {!x.verified_at && " · Sin verificar"}
                  {isStale(x.verified_at) && " · Conviene volver a verificar"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="admin-empty">
          {listings.length ? "No hay fichas en este estado." : "Todavía no hay fichas cargadas."}
        </p>
      )}
    </>
  );
}
