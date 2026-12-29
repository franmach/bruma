import { createServerFn } from "@tanstack/react-start";
import { todayInUruguay, type Experience } from "@/lib/catalog";
import { createPublicClient, photoUrl } from "@/lib/supabase";

export interface Listings {
  items: Experience[];
  /** La base no respondió. No es lo mismo que "no hay fichas". */
  failed: boolean;
}
interface Point {
  lat: number | null;
  lng: number | null;
}
interface Row extends Point {
  slug: string;
  title: string;
  kind: Experience["kind"];
  description: string;
  duration_min: number | null;
  price_type: Experience["priceType"];
  price_amount: number | null;
  currency: Experience["currency"];
  price_band: number | null;
  booking_method: Experience["bookingMethod"];
  booking_target: string | null;
  verified_at: string;
  categories: { name: string };
  localities: { name: string; lat: number; lng: number };
  venues: Point & {
    name: string;
    address: string | null;
    website_url: string | null;
    instagram: string | null;
  };
  experience_photos: { storage_path: string; alt: string; credit: string }[];
  upcoming: { local_date: string; starts_at: string }[];
  scheduled: { id: string }[];
}

// Cuántos días hacia adelante se leen. Cubre la temporada sin mandar un año entero al teléfono.
const horizonDays = 180;
const timeInUruguay = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/Montevideo",
  hour: "2-digit",
  minute: "2-digit",
});

function toExperience(row: Row): Experience {
  // Primero el punto de la experiencia, después el del establecimiento.
  const point = [row, row.venues].find((x) => x.lat !== null && x.lng !== null);
  return {
    id: row.slug,
    name: row.title,
    kind: row.kind,
    description: row.description,
    category: row.categories.name,
    location: row.localities.name,
    venue: {
      name: row.venues.name,
      address: row.venues.address,
      website: row.venues.website_url,
      instagram: row.venues.instagram,
    },
    durationMin: row.duration_min,
    priceType: row.price_type,
    priceAmount: row.price_amount,
    currency: row.currency,
    priceBand: row.price_band,
    bookingMethod: row.booking_method,
    bookingTarget: row.booking_target,
    verifiedAt: row.verified_at,
    lat: point?.lat ?? row.localities.lat,
    lng: point?.lng ?? row.localities.lng,
    approximate: !point,
    photos: row.experience_photos.map(({ storage_path, alt, credit }) => ({
      url: photoUrl(storage_path),
      alt,
      credit,
    })),
    dates: row.upcoming.map((x) => ({
      date: x.local_date,
      time: timeInUruguay.format(new Date(x.starts_at)),
    })),
  };
}

export async function loadListings(
  client = createPublicClient(),
  now = new Date(),
): Promise<Listings> {
  const horizon = todayInUruguay(new Date(now.getTime() + horizonDays * 24 * 60 * 60 * 1000));
  const { data, error } = await client
    .from("experiences")
    .select(
      `slug, title, kind, description, duration_min, price_type, price_amount, currency,
       price_band, booking_method, booking_target, verified_at, lat, lng,
       categories(name), localities(name, lat, lng),
       venues(name, address, website_url, instagram, lat, lng),
       experience_photos(storage_path, alt, credit),
       upcoming:occurrences(local_date, starts_at), scheduled:occurrences(id)`,
    )
    // Los permisos ya ocultan los borradores a los visitantes. El filtro lo deja explícito.
    .eq("status", "published")
    .eq("upcoming.cancelled", false)
    .gt("upcoming.starts_at", now.toISOString())
    .lte("upcoming.local_date", horizon)
    .order("starts_at", { referencedTable: "upcoming" })
    .order("sort_order", { referencedTable: "experience_photos" })
    .limit(1, { referencedTable: "scheduled" })
    .order("title")
    .abortSignal(AbortSignal.timeout(5000))
    .overrideTypes<Row[], { merge: false }>();
  if (error) {
    console.error("No se pudieron leer las fichas publicadas", error);
    return { items: [], failed: true };
  }
  // Tuvo fechas y ya no le quedan: terminó. Una actividad que nunca tuvo se coordina.
  const current = data.filter(
    (x) => x.upcoming.length > 0 || (x.kind === "activity" && !x.scheduled.length),
  );
  return { items: current.map(toExperience), failed: false };
}

export const getListings = createServerFn({ method: "GET" }).handler(() => loadListings());

/** Las fichas cambian poco. Durante un minuto, el navegador reutiliza las que ya tiene. */
export const listingsStaleTime = 60_000;
