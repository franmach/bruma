import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getAdminClient, requireAdminClient } from "@/lib/admin-session.server";
import { isJpeg, maxPhotoBytes, maxPhotos } from "@/lib/photos";
import { photoBucket } from "@/lib/supabase";

const uploadSchema = z.object({
  experienceId: z.uuid(),
  alt: z.string().trim().min(3).max(200),
  credit: z.string().trim().min(2).max(120),
  file: z.instanceof(Blob).refine((x) => x.size > 0 && x.size <= maxPhotoBytes),
});

/** Sube una foto. Devuelve un mensaje si algo falla, o null si salió bien. */
export const uploadPhoto = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    if (!(data instanceof FormData)) throw new Error("Se esperaba un formulario");
    return uploadSchema.parse(Object.fromEntries(data));
  })
  .handler(async ({ data: { experienceId, alt, credit, file } }) => {
    const client = await getAdminClient();
    if (!client) return "Tu sesión venció. Ingresá en otra pestaña y volvé a intentar.";
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!isJpeg(bytes)) return "El archivo no es una foto válida.";

    const existing = await client
      .from("experience_photos")
      .select("sort_order")
      .eq("experience_id", experienceId)
      .order("sort_order", { ascending: false });
    if (existing.error) throw new Error("No se pudieron leer las fotos", { cause: existing.error });
    if (existing.data.length >= maxPhotos) return `Cada ficha admite hasta ${maxPhotos} fotos.`;

    // Un nombre nuevo por foto permite que el navegador las guarde durante un año.
    const path = `${experienceId}/${crypto.randomUUID()}.jpg`;
    const storage = client.storage.from(photoBucket);
    const upload = await storage.upload(path, bytes, {
      contentType: "image/jpeg",
      cacheControl: "31536000",
    });
    if (upload.error) {
      console.error("No se pudo subir la foto", upload.error);
      return "No se pudo subir la foto. Probá de nuevo.";
    }
    const { error } = await client.from("experience_photos").insert({
      experience_id: experienceId,
      storage_path: path,
      alt,
      credit,
      sort_order: (existing.data[0]?.sort_order ?? -1) + 1,
    });
    if (error) {
      console.error("No se pudo registrar la foto", error);
      await storage.remove([path]); // Sin registro, el archivo quedaría suelto.
      return "No se pudo guardar la foto. Probá de nuevo.";
    }
    return null;
  });

const photoId = z.object({ id: z.uuid() });

export const deletePhoto = createServerFn({ method: "POST" })
  .validator(photoId)
  .handler(async ({ data: { id } }) => {
    const client = await requireAdminClient();
    const { data, error } = await client
      .from("experience_photos")
      .delete()
      .eq("id", id)
      .select("storage_path")
      .single();
    if (error) throw new Error("No se pudo quitar la foto", { cause: error });
    // Ya no se ve en el sitio. Si falla esto, solo queda un archivo sin usar.
    const removed = await client.storage.from(photoBucket).remove([data.storage_path as string]);
    if (removed.error) console.error("Quedó un archivo sin usar", data.storage_path, removed.error);
  });

/** La portada es la primera foto: la pone antes que todas las demás. */
export const makeCover = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid(), experienceId: z.uuid() }))
  .handler(async ({ data: { id, experienceId } }) => {
    const client = await requireAdminClient();
    const first = await client
      .from("experience_photos")
      .select("sort_order")
      .eq("experience_id", experienceId)
      .order("sort_order")
      .limit(1)
      .single();
    if (first.error) throw new Error("No se pudieron leer las fotos", { cause: first.error });
    const { error } = await client
      .from("experience_photos")
      .update({ sort_order: (first.data.sort_order as number) - 1 })
      .eq("id", id);
    if (error) throw new Error("No se pudo cambiar la portada", { cause: error });
  });
