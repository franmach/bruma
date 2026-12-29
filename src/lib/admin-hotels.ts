import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdminClient } from "@/lib/admin-session.server";
import { parseCoordinates, slugify } from "@/lib/listing";

export interface QrCode {
  code: string;
  placement: string;
  active: boolean;
}
export interface Hotel {
  id: string;
  name: string;
  localities: { name: string };
  qr_codes: QrCode[];
}

export const listHotels = createServerFn({ method: "GET" }).handler(async () => {
  const client = await requireAdminClient();
  const [hotels, localities] = await Promise.all([
    client
      .from("partners")
      .select("id, name, localities(name), qr_codes(code, placement, active)")
      .order("name")
      .order("placement", { referencedTable: "qr_codes" })
      .overrideTypes<Hotel[], { merge: false }>(),
    client.from("localities").select("id, name").order("sort_order"),
  ]);
  const error = hotels.error ?? localities.error;
  if (error) throw new Error("No se pudieron leer los hoteles", { cause: error });
  return {
    hotels: hotels.data as Hotel[],
    localities: localities.data as { id: string; name: string }[],
  };
});

export const addHotel = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string().trim().min(2).max(100),
      localityId: z.uuid(),
      coordinates: z.string().trim().max(60),
    }),
  )
  .handler(async ({ data: { name, localityId, coordinates } }) => {
    const point = parseCoordinates(coordinates);
    if (coordinates && !point) return "Usá el formato de Google Maps: -34.8412, -54.6321";
    const client = await requireAdminClient();
    const { error } = await client.from("partners").insert({
      name,
      slug: slugify(name),
      locality_id: localityId,
      lat: point?.lat ?? null,
      lng: point?.lng ?? null,
    });
    if (error?.code === "23505") return "Ya hay un hotel con ese nombre."; // Valor repetido
    if (error) throw new Error("No se pudo agregar el hotel", { cause: error });
    return null;
  });

/** Seis símbolos al azar, sin los que se confunden al leerlos en papel: 0 y o, 1, l, i. */
export function newQrCode(random = crypto.getRandomValues(new Uint8Array(6))) {
  const letters = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from(random, (x) => letters[x % letters.length]).join("");
}

export const addQrCode = createServerFn({ method: "POST" })
  .validator(z.object({ hotelId: z.uuid(), placement: z.string().trim().min(2).max(60) }))
  .handler(async ({ data: { hotelId, placement } }) => {
    const client = await requireAdminClient();
    const { error } = await client
      .from("qr_codes")
      .insert({ code: newQrCode(), partner_id: hotelId, placement });
    if (error) throw new Error("No se pudo crear el código", { cause: error });
    return null;
  });

/** Un código no se borra: hay papeles impresos y mediciones que dependen de él. */
export const setQrActive = createServerFn({ method: "POST" })
  .validator(z.object({ code: z.string().max(12), active: z.boolean() }))
  .handler(async ({ data: { code, active } }) => {
    const client = await requireAdminClient();
    const { data, error } = await client
      .from("qr_codes")
      .update({ active })
      .eq("code", code)
      .select("code");
    if (error || !data.length) throw new Error("No se pudo cambiar el código", { cause: error });
    return null;
  });

export interface Metrics {
  sources: {
    code: string | null;
    partner: string | null;
    placement: string | null;
    scans: number;
    visits: number;
    views: number;
    clicks: number;
    booking_visits: number;
  }[];
  experiences: { title: string; venue: string; views: number; clicks: number }[];
  inquiries: { occurred_at: string; code: string; title: string; venue: string }[];
}
export const getMetrics = createServerFn({ method: "GET" })
  .validator(z.object({ from: z.iso.date(), until: z.iso.date() }))
  .handler(async ({ data: { from, until } }) => {
    const client = await requireAdminClient();
    const { data, error } = await client.rpc("metrics", { p_from: from, p_until: until });
    if (error) throw new Error("No se pudieron leer los números", { cause: error });
    return data as Metrics;
  });
