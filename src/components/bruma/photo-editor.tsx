import { useRouter } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { deletePhoto, makeCover, uploadPhoto } from "@/lib/admin-photos";
import { maxPhotos, shrinkPhoto, type AdminPhoto } from "@/lib/photos";

/** Fotos de una ficha ya guardada. Cada cambio se aplica en el momento, sin tocar el formulario. */
export function PhotoEditor({
  experienceId,
  photos,
}: {
  experienceId: string;
  photos: AdminPhoto[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (action: () => Promise<string | null | void>, done: string) => {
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

  const upload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const element = event.currentTarget;
    const data = new FormData(element);
    const ok = await run(async () => {
      let photo: Blob;
      try {
        photo = await shrinkPhoto(data.get("file") as File);
      } catch {
        return "No pudimos leer esa foto. Probá con un archivo JPG o PNG.";
      }
      data.set("file", photo, "foto.jpg");
      data.set("experienceId", experienceId);
      return uploadPhoto({ data });
    }, "Foto agregada");
    if (ok) element.reset();
  };

  return (
    <section className="admin-photos" aria-labelledby="photos-title">
      <h2 id="photos-title">Fotos</h2>
      <p className="admin-note">
        Se guardan al subirlas. Usá solo fotos propias o con permiso del establecimiento.
      </p>
      {photos.length > 0 && (
        <ul>
          {photos.map((photo, i) => (
            <li key={photo.id}>
              <img src={photo.url} alt={photo.alt} loading="lazy" />
              <span>{photo.credit}</span>
              <div>
                {i === 0 ? (
                  <b>Portada</b>
                ) : (
                  <button
                    type="button"
                    className="text-button"
                    disabled={busy}
                    onClick={() =>
                      void run(
                        () => makeCover({ data: { id: photo.id, experienceId } }),
                        "Portada cambiada",
                      )
                    }
                  >
                    Usar de portada
                  </button>
                )}
                <button
                  type="button"
                  className="text-button"
                  aria-label={`Quitar foto: ${photo.alt}`}
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm("¿Quitar esta foto? No se puede deshacer."))
                      void run(() => deletePhoto({ data: { id: photo.id } }), "Foto quitada");
                  }}
                >
                  Quitar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {photos.length < maxPhotos ? (
        <form onSubmit={upload}>
          <label className="form-field">
            Foto
            <input name="file" type="file" accept="image/jpeg,image/png,image/webp" required />
          </label>
          <div className="form-row">
            <label className="form-field">
              Qué se ve en la foto
              <input
                name="alt"
                required
                minLength={3}
                maxLength={200}
                placeholder="Jinetes en la playa al atardecer"
              />
            </label>
            <label className="form-field">
              Autor o quién dio permiso
              <input name="credit" required minLength={2} maxLength={120} />
              <small>Se muestra debajo de la foto.</small>
            </label>
          </div>
          <button className="button button-outline" disabled={busy}>
            {busy ? "Un momento…" : "Subir foto"}
          </button>
        </form>
      ) : (
        <p className="admin-note">Llegaste al máximo de {maxPhotos} fotos.</p>
      )}
      {error && (
        <p role="alert" className="admin-error">
          {error}
        </p>
      )}
    </section>
  );
}
