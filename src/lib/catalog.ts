import { z } from "zod";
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
export const destinationPhotos = [
  images.coast,
  images.village,
  images.sunset,
  images.sailing,
  images.coast,
  images.village,
  images.sailing,
  images.vineyard,
];
export interface Experience {
  externalUrl?: string;
  id: string;
  name: string;
  venue: string;
  category: string;
  location: string;
  image: string;
  gallery: string[];
  price: number;
  date: string;
  time: string;
  duration: string;
  rating: number;
  reviews: number;
  capacity: number;
  recurring: boolean;
  featured: boolean;
  description: string;
  includes: string[];
  lat: number;
  lng: number;
}
const records: Array<
  [string, string, string, string, string, keyof typeof images, number, string, string, boolean]
> = [
  [
    "garzon",
    "Entre viñedos y sabores",
    "Bodega Garzón",
    "Bodegas",
    "Garzón",
    "vineyard",
    2400,
    "2027-01-05",
    "16:00",
    true,
  ],
  [
    "marismo",
    "Una cena bajo las estrellas",
    "Marismo",
    "Gastronomía",
    "José Ignacio",
    "dining",
    3200,
    "2027-01-05",
    "20:30",
    true,
  ],
  [
    "sunset",
    "Sunset frente al mar",
    "La Huella · experiencia demo",
    "Eventos",
    "José Ignacio",
    "sunset",
    1800,
    "2026-12-19",
    "18:30",
    false,
  ],
  [
    "farm",
    "De la huerta a la mesa",
    "Cruz del Sur Farm",
    "Gastronomía",
    "José Ignacio",
    "dining",
    2100,
    "2027-01-05",
    "13:00",
    true,
  ],
  [
    "cabalgata",
    "A caballo, entre dunas y mar",
    "Senderos del Este",
    "Naturaleza",
    "José Ignacio",
    "horses",
    1600,
    "2027-01-05",
    "17:00",
    true,
  ],
  [
    "velero",
    "El horizonte desde un velero",
    "Navegá Punta",
    "Náutica",
    "Punta del Este",
    "sailing",
    2800,
    "2027-01-05",
    "15:00",
    true,
  ],
  [
    "jazz",
    "Una noche de jazz en La Barra",
    "Patio de La Barra",
    "Eventos",
    "La Barra",
    "dining",
    950,
    "2026-12-20",
    "21:00",
    false,
  ],
  [
    "bikini",
    "Tardes lentas en Bikini",
    "Bikini Beach Club",
    "Eventos",
    "Manantiales",
    "sunset",
    1200,
    "2026-12-21",
    "18:00",
    false,
  ],
  [
    "ballena",
    "El atardecer de Punta Ballena",
    "Miradores del Este",
    "Naturaleza",
    "Punta Ballena",
    "coast",
    0,
    "2027-01-05",
    "18:30",
    true,
  ],
  [
    "piriapolis",
    "Cerro, bosque y costa",
    "Caminos de Piriápolis",
    "Naturaleza",
    "Piriápolis",
    "village",
    850,
    "2027-01-05",
    "09:00",
    true,
  ],
  [
    "maldonado",
    "Sabores del mercado local",
    "Mesa de Maldonado",
    "Gastronomía",
    "Maldonado",
    "dining",
    1400,
    "2027-01-05",
    "12:30",
    true,
  ],
  [
    "oliva",
    "El secreto de los olivares",
    "Olivares de Garzón",
    "Bodegas",
    "Garzón",
    "vineyard",
    1700,
    "2027-01-05",
    "11:00",
    true,
  ],
  [
    "surf",
    "Tu primera ola",
    "Escuela de Mar",
    "Náutica",
    "Manantiales",
    "sailing",
    1500,
    "2027-01-05",
    "10:00",
    true,
  ],
  [
    "yoga",
    "Respirar junto al océano",
    "Calma José Ignacio",
    "Bienestar",
    "José Ignacio",
    "coast",
    700,
    "2027-01-05",
    "08:00",
    true,
  ],
  [
    "arte",
    "Arte y vino en el pueblo",
    "Galería del Pueblo",
    "Eventos",
    "Garzón",
    "village",
    1100,
    "2027-01-05",
    "19:00",
    false,
  ],
  [
    "isla",
    "Una escapada a Isla Gorriti",
    "Navegá Punta",
    "Náutica",
    "Punta del Este",
    "sailing",
    1900,
    "2027-01-05",
    "11:00",
    true,
  ],
  [
    "barra",
    "Cocina de estación en La Barra",
    "Casa del Río",
    "Gastronomía",
    "La Barra",
    "dining",
    2300,
    "2027-01-05",
    "20:00",
    true,
  ],
  [
    "retiro",
    "Una pausa entre los pinos",
    "Refugio del Bosque",
    "Bienestar",
    "Punta Ballena",
    "village",
    2000,
    "2027-01-05",
    "09:30",
    true,
  ],
];
const descriptions: Record<string, string> = {
  Bodegas:
    "Un recorrido sin apuro por los aromas y paisajes de la región. Conocé el proceso de elaboración, descubrí sabores locales y disfrutá una degustación guiada, en un entorno que invita a quedarse un poco más.",
  Gastronomía:
    "Hay lugares que se descubren a través de sus sabores. Una propuesta de cocina de estación, ingredientes de productores locales y una mesa compartida con la esencia del este uruguayo. Una experiencia para disfrutar con todos los sentidos.",
  Eventos:
    "Cuando baja el sol, comienza otro ritmo. Música, encuentros y un entorno especial se unen en una experiencia para compartir, brindar y crear esos recuerdos que hacen único un viaje.",
  Naturaleza:
    "Salí de la rutina y conectá con el lado más natural de la costa. Un paseo acompañado por guías locales, paisajes abiertos y el sonido del océano. No necesitás experiencia previa, solo ganas de descubrir.",
  Náutica:
    "La costa tiene otra perspectiva desde el agua. Disfrutá una aventura acompañada por un equipo local, con todo el equipamiento incluido y tiempo para contemplar el horizonte. La salida está sujeta a condiciones del tiempo.",
  Bienestar:
    "Un momento para bajar el ritmo y volver a vos. Una experiencia guiada en un entorno natural, pensada para todos los niveles y acompañada por el aire del océano.",
};
export const experiences: Experience[] = records.map((r, i) => {
  const [id, name, venue, category, location, photo, price, date, time, recurring] = r;
  const center = coordinates[location] ?? [-34.834, -54.638];
  return {
    id,
    name,
    venue,
    category,
    location,
    image: images[photo],
    gallery: [
      images[photo],
      images[photo === "vineyard" ? "village" : "coast"],
      images[photo === "dining" ? "sunset" : "dining"],
    ],
    price,
    date,
    time,
    recurring,
    duration: category === "Eventos" ? "3 horas" : "2 horas",
    rating: i % 3 === 0 ? 4.9 : 4.8,
    reviews: 12 + i * 7,
    capacity: 8,
    featured: i < 6,
    description: descriptions[category] ?? "",
    includes: [
      "Acompañamiento de un anfitrión local",
      "Todo lo necesario para la experiencia",
      "Un encuentro con la esencia de la región",
    ],
    lat: center[0] + ((i % 3) - 1) * 0.008,
    lng: center[1] + ((i % 4) - 1) * 0.009,
  };
});
// La URL la puede escribir cualquiera. Con .catch(undefined), un valor inválido se ignora
// en lugar de romper la página.
export const searchSchema = z.object({
  location: z.string().optional().catch(undefined),
  category: z.string().optional().catch(undefined),
  date: z.iso.date().optional().catch(undefined),
  max: z.number().optional().catch(undefined),
  sort: z.string().optional().catch(undefined),
  view: z.string().optional().catch(undefined),
  saved: z.boolean().optional().catch(undefined),
  q: z.string().optional().catch(undefined),
});
export type DiscoveryFilters = z.infer<typeof searchSchema>;
const season = { from: "2026-12-18", until: "2027-03-31" };
export function availableOn(e: Experience, date: string) {
  return !date || (e.recurring && date >= season.from && date <= season.until) || e.date === date;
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
/** Quita lo que ya pasó. Las fechas "AAAA-MM-DD" se pueden comparar como texto. */
export function upcomingExperiences(items: Experience[], today = todayInUruguay()) {
  return items.filter((e) => (e.recurring ? season.until : e.date) >= today);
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
      (filters.max === undefined || e.price <= Math.max(0, filters.max)) &&
      (!filters.saved || favorites.includes(e.id)) &&
      (!filters.q ||
        `${e.name} ${e.venue} ${e.location}`
          .toLocaleLowerCase("es")
          .includes(filters.q.toLocaleLowerCase("es"))),
  );
  return selected.sort((a, b) =>
    filters.sort === "precio"
      ? a.price - b.price
      : filters.sort === "distancia"
        ? distanceKm(a) - distanceKm(b)
        : filters.sort === "popularidad"
          ? b.reviews - a.reviews
          : a.date.localeCompare(b.date) || a.time.localeCompare(b.time),
  );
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
export function priceLabel(value: number) {
  return value === 0 ? "Gratis" : `$ ${value.toLocaleString("es-UY")}`;
}
export function dateLabel(date: string, short = false) {
  if (!date) return "Cualquier fecha";
  const value = new Date(`${date}T12:00:00`);
  return Number.isNaN(value.getTime())
    ? "Cualquier fecha"
    : value.toLocaleDateString("es-UY", { day: "numeric", month: short ? "short" : "long" });
}
export function bookingTotal(price: number, guests: number) {
  return price * Math.max(1, Math.min(8, Math.floor(guests)));
}
