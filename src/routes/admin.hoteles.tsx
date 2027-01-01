import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { renderSVG } from "uqr";
import { addHotel, addQrCode, listHotels, setQrActive, type QrCode } from "@/lib/admin-hotels";

export const Route = createFileRoute("/admin/hoteles")({
  loader: () => listHotels(),
  gcTime: 0,
  component: Hotels,
});

// La dirección definitiva del sitio. Hasta que haya dominio no está configurada.
const siteUrl: string | undefined = import.meta.env["VITE_SITE_URL"];

function downloadQr(qr: QrCode, hotel: string) {
  const svg = renderSVG(`${siteUrl ?? window.location.origin}/q/${qr.code}`, {
    ecc: "Q", // Se lee aunque se tape o se raye hasta una cuarta parte.
    border: 4,
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  link.download = `QR ${hotel} ${qr.placement}.svg`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function Hotels() {
  const { hotels, localities } = Route.useLoaderData();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (action: () => Promise<string | null>, done: string) => {
    setBusy(true);
    setError("");
    try {
      const message = await action();
      if (message) {
        setError(message);
        return false;
      }
      await router.invalidate();
      toast.success(done);
      return true;
    } catch {
      setError("No se pudo completar. Probá de nuevo.");
      return false;
    } finally {
      setBusy(false);
    }
  };
  const submit =
    (action: (data: FormData) => Promise<string | null>, done: string) =>
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (await run(() => action(new FormData(form)), done)) form.reset();
    };

  return (
    <>
      <div className="admin-heading">
        <h1>Hoteles y QR</h1>
      </div>
      {!siteUrl && (
        <p className="admin-warning">
          Todavía no hay dominio. Los QR que descargues sirven para probar, no para imprimir.
        </p>
      )}
      {error && (
        <p role="alert" className="admin-error">
          {error}
        </p>
      )}
      {hotels.map((hotel) => (
        <section key={hotel.id} className="admin-hotel" aria-label={hotel.name}>
          <h2>{hotel.name}</h2>
          <p className="admin-note">Abre en {hotel.localities.name}</p>
          {hotel.qr_codes.length > 0 && (
            <ul>
              {hotel.qr_codes.map((qr) => (
                <li key={qr.code}>
                  <span>
                    <b>{qr.placement}</b> /q/{qr.code}
                    {!qr.active && " · Desactivado"}
                  </span>
                  <span>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => downloadQr(qr, hotel.name)}
                    >
                      Descargar QR
                    </button>
                    <button
                      type="button"
                      className="text-button"
                      disabled={busy}
                      onClick={() =>
                        void run(
                          () => setQrActive({ data: { code: qr.code, active: !qr.active } }),
                          qr.active ? "Código desactivado" : "Código activado",
                        )
                      }
                    >
                      {qr.active ? "Desactivar" : "Activar"}
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <form
            className="admin-inline"
            onSubmit={submit(
              (data) =>
                addQrCode({
                  data: { hotelId: hotel.id, placement: String(data.get("placement")) },
                }),
              "Código creado",
            )}
          >
            <label className="form-field">
              Dónde va el nuevo código
              <input
                name="placement"
                required
                minLength={2}
                maxLength={60}
                placeholder="Recepción"
              />
            </label>
            <button className="button button-outline" disabled={busy}>
              Crear código
            </button>
          </form>
        </section>
      ))}
      <form
        className="admin-hotel"
        onSubmit={submit(
          (data) =>
            addHotel({
              data: {
                name: String(data.get("name")),
                localityId: String(data.get("locality")),
                coordinates: String(data.get("coordinates")),
              },
            }),
          "Hotel agregado",
        )}
      >
        <h2>Agregar un hotel</h2>
        <div className="form-row">
          <label className="form-field">
            Nombre del hotel
            <input name="name" required minLength={2} maxLength={100} />
          </label>
          <label className="form-field">
            Localidad que abre el QR
            <select name="locality" required defaultValue="">
              <option value="" disabled>
                Elegí una
              </option>
              {localities.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="form-field">
          Coordenadas (opcional)
          <input name="coordinates" placeholder="-34.8412, -54.6321" />
        </label>
        <button className="button button-primary" disabled={busy}>
          Agregar hotel
        </button>
      </form>
    </>
  );
}
