import { z } from "zod";
import type { Photo } from "@/lib/photos";
import coast from "@/assets/coast.asset.json";
import vineyard from "@/assets/vineyard.asset.json";
import dining from "@/assets/dining.asset.json";
import sunset from "@/assets/sunset.asset.json";
import horses from "@/assets/horses.asset.json";
import sailing from "@/assets/sailing.asset.json";
import village from "@/assets/village.asset.json";

export const images = {
  coast: coast.url,
  vineyard: vineyard.url,
  dining: dining.url,
  sunset: sunset.url,
  horses: horses.url,
  sailing: sailing.url,
  village: village.url,
};
export const locations = [
  "José Ignacio",
  "La Barra",
  "Manantiales",
  "Punta del Este",
  "Punta Ballena",
  "Maldonado",
  "Piriápolis",
  "Garzón",
];
export const categories = [
  "Todas",
  "Gastronomía",
  "Bodegas",
  "Naturaleza",
  "Náutica",
  "Eventos",
  "Bienestar",
];
export const coordinates: Record<string, [number, number]> = {
  "José Ignacio": [-34.834, -54.638],
  "La Barra": [-34.913, -54.856],
  Manantiales: [-34.902, -54.824],
  "Punta del Este": [-34.961, -54.945],
  "Punta Ballena": [-34.909, -55.043],
  Maldonado: [-34.902, -54.959],
  Piriápolis: [-34.867, -55.274],
  Garzón: [-34.594, -54.548],
};
export interface ExperienceDate {
  date: string;
  time: string;
}
/** Una ficha publicada, como la usa el sitio. El id es el slug: aparece en la dirección. */
export interface Experience {
  id: string;
  name: string;
  kind: "event" | "activity";
  description: string;
  category: string;
  location: string;
  venue: { name: string; address: string | null; website: string | null; instagram: string | null };
  durationMin: number | null;
  priceType: "free" | "per_person" | "per_group" | "from" | "on_request";
  priceAmount: number | null;
  currency: "UYU" | "USD" | null;
  /** De 0 (gratis) a 4. Es null cuando el precio es a consultar y no se sabe. */
  priceBand: number | null;
  bookingMethod: "external_link" | "whatsapp" | "phone" | "walk_in";
  bookingTarget: string | null;
  verifiedAt: string;
  lat: number;
  lng: number;
  /** Sin coordenadas propias se usa el centro de la localidad. */
  approximate: boolean;
  /** La primera es la portada. */
  photos: Photo[];
  /** Próximas fechas, en orden. Vacío significa "a coordinar". */
  dates: ExperienceDate[];
}
// La URL la puede escribir cualquiera. Con .catch(undefined), un valor inválido se ignora
// en lugar de romper la página.
export const searchSchema = z.object({
  location: z.string().optional().catch(undefined),
  category: z.string().optional().catch(undefined),
  date: z.iso.date().optional().catch(undefined),
  level: z.number().int().min(0).max(4).optional().catch(undefined),
  sort: z.string().optional().catch(undefined),
  view: z.string().optional().catch(undefined),
  saved: z.boolean().optional().catch(undefined),
  q: z.string().optional().catch(undefined),
});
export type DiscoveryFilters = z.infer<typeof searchSchema>;
export function availableOn(e: Experience, date: string) {
  return !date || e.dates.some((x) => x.date === date);
}
/** Fecha de hoy en Uruguay, como "2026-12-23". El servidor corre en UTC, tres horas adelantado. */
export function todayInUruguay(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Montevideo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
export function filterExperiences(
  items: Experience[],
  filters: DiscoveryFilters,
  favorites: string[] = [],
) {
  const selected = items.filter(
    (e) =>
      (!filters.location ||
        filters.location === "Todas las localidades" ||
        e.location === filters.location) &&
      (!filters.category || filters.category === "Todas" || e.category === filters.category) &&
      availableOn(e, filters.date ?? "") &&
      (filters.level === undefined || (e.priceBand !== null && e.priceBand <= filters.level)) &&
      (!filters.saved || favorites.includes(e.id)) &&
      (!filters.q ||
        `${e.name} ${e.venue.name} ${e.location}`
          .toLocaleLowerCase("es")
          .includes(filters.q.toLocaleLowerCase("es"))),
  );
  return selected.sort((a, b) =>
    filters.sort === "precio"
      ? (a.priceBand ?? 9) - (b.priceBand ?? 9)
      : filters.sort === "distancia"
        ? distanceKm(a) - distanceKm(b)
        : nextDateKey(a).localeCompare(nextDateKey(b)),
  );
}
/** Para ordenar por fecha. Las que se coordinan van al final. */
function nextDateKey(e: Experience) {
  const next = e.dates[0];
  return next ? `${next.date} ${next.time}` : "9999";
}
export function distanceKm(e: Experience) {
  const center = coordinates["José Ignacio"]!;
  const rad = Math.PI / 180;
  const a =
    Math.sin(((e.lat - center[0]) * rad) / 2) ** 2 +
    Math.cos(center[0] * rad) *
      Math.cos(e.lat * rad) *
      Math.sin(((e.lng - center[1]) * rad) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
export function priceLabel(e: Experience) {
  if (e.priceType === "free") return "Gratis";
  if (e.priceAmount === null) return "A consultar";
  return `${e.currency === "USD" ? "USD" : "$"} ${e.priceAmount.toLocaleString("es-UY")}`;
}
export function priceUnit(e: Experience) {
  if (e.priceAmount === null) return "";
  return e.priceType === "per_person" ? "/ persona" : e.priceType === "per_group" ? "/ grupo" : "";
}
export function durationLabel(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ");
}
export function dateLabel(date: string, short = false) {
  if (!date) return "Cualquier fecha";
  const value = new Date(`${date}T12:00:00`);
  return Number.isNaN(value.getTime())
    ? "Cualquier fecha"
    : value.toLocaleDateString("es-UY", { day: "numeric", month: short ? "short" : "long" });
}
