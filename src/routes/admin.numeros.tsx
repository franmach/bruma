import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getMetrics } from "@/lib/admin-hotels";
import { todayInUruguay } from "@/lib/catalog";

const day = 24 * 60 * 60 * 1000;
export const Route = createFileRoute("/admin/numeros")({
  validateSearch: z.object({
    desde: z.iso.date().optional().catch(undefined),
    hasta: z.iso.date().optional().catch(undefined),
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const until = deps.hasta ?? todayInUruguay();
    const from = deps.desde ?? todayInUruguay(new Date(Date.now() - 29 * day));
    return { from, until, metrics: await getMetrics({ data: { from, until } }) };
  },
  gcTime: 0,
  component: Numbers,
});

const percent = (part: number, total: number) =>
  total ? `${Math.round((part / total) * 100)} %` : "–";

function Numbers() {
  const { from, until, metrics } = Route.useLoaderData();
  const navigate = Route.useNavigate();
  const { sources, experiences, inquiries } = metrics;
  return (
    <>
      <div className="admin-heading">
        <h1>Números</h1>
      </div>
      <div className="form-row">
        <label className="form-field">
          Desde
          <input
            type="date"
            value={from}
            max={until}
            onChange={(e) =>
              e.target.value && void navigate({ search: { desde: e.target.value, hasta: until } })
            }
          />
        </label>
        <label className="form-field">
          Hasta
          <input
            type="date"
            value={until}
            min={from}
            onChange={(e) =>
              e.target.value && void navigate({ search: { desde: from, hasta: e.target.value } })
            }
          />
        </label>
      </div>
      {sources.length === 0 ? (
        <p className="admin-empty">No hay visitas registradas en estas fechas.</p>
      ) : (
        <>
          <h2>De dónde llegan</h2>
          <p className="admin-note">
            Una visita es un teléfono durante un día. Cuenta desde que escanea un QR o abre una
            ficha.
          </p>
          <div className="admin-table">
            <table>
              <thead>
                <tr>
                  <th>Origen</th>
                  <th>Escaneos</th>
                  <th>Visitas</th>
                  <th>Fichas vistas</th>
                  <th>Toques en reservar</th>
                  <th>Visitas que tocan reservar</th>
                </tr>
              </thead>
              <tbody>
                {sources.map((x) => (
                  <tr key={x.code ?? "directo"}>
                    <th>{x.code ? `${x.partner}, ${x.placement}` : "Sin QR"}</th>
                    <td>{x.scans}</td>
                    <td>{x.visits}</td>
                    <td>{x.views}</td>
                    <td>{x.clicks}</td>
                    <td>{percent(x.booking_visits, x.visits)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {experiences.length > 0 && (
            <>
              <h2>Qué miran</h2>
              <div className="admin-table">
                <table>
                  <thead>
                    <tr>
                      <th>Experiencia</th>
                      <th>Veces vista</th>
                      <th>Toques en reservar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {experiences.map((x) => (
                      <tr key={`${x.title} ${x.venue}`}>
                        <th>
                          {x.title}, {x.venue}
                        </th>
                        <td>{x.views}</td>
                        <td>{x.clicks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {inquiries.length > 0 && (
            <>
              <h2>Consultas por WhatsApp</h2>
              <p className="admin-note">
                Con el código podés preguntarle al establecimiento si la consulta llegó y terminó en
                reserva. Se muestran las últimas 100.
              </p>
              <div className="admin-table">
                <table>
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Cuándo</th>
                      <th>Experiencia</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inquiries.map((x) => (
                      <tr key={`${x.code} ${x.occurred_at}`}>
                        <th>{x.code}</th>
                        <td>
                          {new Date(x.occurred_at).toLocaleString("es-UY", {
                            timeZone: "America/Montevideo",
                            day: "numeric",
                            month: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td>
                          {x.title}, {x.venue}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}
