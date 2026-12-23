import { z } from "zod";
import { todayInUruguay } from "@/lib/catalog";

export const priceTypes = {
  per_person: "Por persona",
  per_group: "Por grupo",
  from: "Desde",
  free: "Gratis",
  on_request: "A consultar",
} as const;
export const bookingMethods = {
  whatsapp: "WhatsApp",
  phone: "Teléfono",
  external_link: "Página web",
  walk_in: "Sin reserva",
} as const;
export const statusLabels = {
  draft: "Borrador",
  pending: "Pendiente",
  published: "Publicada",
  archived: "Archivada",
} as const;
export const weekdayLabels = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
export type ListingStatus = keyof typeof statusLabels;

const text = z.string().trim();
const scheduleSchema = z.object({
  mode: z.enum(["once", "weekly"]),
  date: text,
  weekdays: z.array(z.number().int().min(1).max(7)),
  startTime: text,
  validFrom: text,
  validUntil: text,
});
/** Lo que hay en el formulario: casi todo es texto, como lo escribe la persona. */
export const listingFormSchema = z.object({
  id: z.uuid().nullable(),
  status: z.enum(["draft", "pending", "published", "archived"]),
  kind: z.enum(["activity", "event"]),
  title: text,
  description: text,
  locality: text,
  category: text,
  venueId: text,
  venueName: text,
  venueAddress: text,
  venueWebsite: text,
  venueInstagram: text,
  venueCoordinates: text,
  duration: text,
  priceType: z.enum(["per_person", "per_group", "from", "free", "on_request"]),
  priceAmount: text,
  currency: z.enum(["UYU", "USD"]),
  priceBand: text,
  bookingMethod: z.enum(["whatsapp", "phone", "external_link", "walk_in"]),
  bookingTarget: text,
  source: text,
  verifiedAt: z.string().nullable(),
  verifiedNow: z.boolean(),
  schedule: z.array(scheduleSchema).max(20),
});
export type ListingForm = z.infer<typeof listingFormSchema>;
export type ScheduleForm = ListingForm["schedule"][number];
export type ListingErrors = Partial<Record<keyof ListingForm, string>>;

export const emptySchedule: ScheduleForm = {
  mode: "weekly",
  date: "",
  weekdays: [],
  startTime: "",
  validFrom: "",
  validUntil: "",
};
export const emptyListing: ListingForm = {
  id: null,
  status: "draft",
  kind: "activity",
  title: "",
  description: "",
  locality: "",
  category: "",
  venueId: "",
  venueName: "",
  venueAddress: "",
  venueWebsite: "",
  venueInstagram: "",
  venueCoordinates: "",
  duration: "",
  priceType: "per_person",
  priceAmount: "",
  currency: "UYU",
  priceBand: "",
  bookingMethod: "whatsapp",
  bookingTarget: "",
  source: "",
  verifiedAt: null,
  verifiedNow: false,
  schedule: [],
};

export interface VenueOption {
  id: string;
  name: string;
  address: string | null;
  website_url: string | null;
  instagram: string | null;
  lat: number | null;
  lng: number | null;
}
export function venueFields(venue: VenueOption) {
  return {
    venueId: venue.id,
    venueName: venue.name,
    venueAddress: venue.address ?? "",
    venueWebsite: venue.website_url ?? "",
    venueInstagram: venue.instagram ?? "",
    venueCoordinates: venue.lat !== null && venue.lng !== null ? `${venue.lat}, ${venue.lng}` : "",
  };
}

/** "Cabalgata al atardecer" → "cabalgata-al-atardecer" */
export function slugify(value: string) {
  return (
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "ficha"
  );
}
/** Acepta lo que copia Google Maps: "-34.8412, -54.6321" */
export function parseCoordinates(value: string) {
  const match = /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/.exec(value.trim());
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}
/** Quita espacios y guiones. Exige código de país, porque WhatsApp lo necesita. */
export function parsePhone(value: string) {
  const phone = value.replace(/[\s().-]/g, "");
  return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : null;
}
export function isWebAddress(value: string) {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

const isDate = (value: string) => z.iso.date().safeParse(value).success;
const isTime = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const dayMs = 24 * 60 * 60 * 1000;
/** Lunes = 1 … domingo = 7, igual que "isodow" en PostgreSQL. */
export const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay() || 7;

/** Fechas que salen de una regla. La base hace el mismo cálculo al guardar. */
export function scheduleDates(rule: ScheduleForm): string[] {
  if (rule.mode === "once") return isDate(rule.date) ? [rule.date] : [];
  if (!isDate(rule.validFrom) || !isDate(rule.validUntil)) return [];
  const start = Date.parse(rule.validFrom);
  const days = (Date.parse(rule.validUntil) - start) / dayMs;
  if (days > 366) return [];
  const dates: string[] = [];
  for (let i = 0; i <= days; i++) {
    const date = new Date(start + i * dayMs).toISOString().slice(0, 10);
    if (rule.weekdays.includes(weekdayOf(date))) dates.push(date);
  }
  return dates;
}

function scheduleError(rules: ScheduleForm[]) {
  for (const [i, rule] of rules.entries()) {
    const name = `Horario ${i + 1}: `;
    if (!isTime(rule.startTime)) return `${name}falta la hora.`;
    if (rule.mode === "once") {
      if (!isDate(rule.date)) return `${name}falta la fecha.`;
      continue;
    }
    if (!rule.weekdays.length) return `${name}elegí al menos un día de la semana.`;
    if (!isDate(rule.validFrom) || !isDate(rule.validUntil))
      return `${name}faltan las fechas de inicio y fin.`;
    if (rule.validUntil < rule.validFrom) return `${name}la fecha de fin es anterior al inicio.`;
    if (Date.parse(rule.validUntil) - Date.parse(rule.validFrom) > 366 * dayMs)
      return `${name}el período puede ser de un año como máximo.`;
    if (!scheduleDates(rule).length) return `${name}ese período no incluye los días elegidos.`;
  }
  return undefined;
}

/**
 * Revisa una ficha. Un borrador puede estar incompleto; para publicarla se exige más.
 * Corre en el navegador, para avisar rápido, y otra vez en el servidor, que es la que vale.
 */
export function validateListing(form: ListingForm, today = todayInUruguay()): ListingErrors {
  const errors: ListingErrors = {};
  const publishing = form.status === "published";
  if (form.title.length < 3 || form.title.length > 100)
    errors.title = "Escribí un nombre de entre 3 y 100 letras.";
  if (form.description.length > 2500) errors.description = "Usá 2.500 letras como máximo.";
  if (!form.locality) errors.locality = "Elegí una localidad.";
  if (!form.category) errors.category = "Elegí una categoría.";
  if (form.venueName.length < 2 || form.venueName.length > 100)
    errors.venueName = "Escribí el nombre del establecimiento.";
  if (form.venueWebsite && !isWebAddress(form.venueWebsite))
    errors.venueWebsite = "La dirección debe empezar con https:// o http://.";
  if (form.venueCoordinates && !parseCoordinates(form.venueCoordinates))
    errors.venueCoordinates = "Usá el formato de Google Maps: -34.8412, -54.6321";
  if (form.duration && !(Number.isInteger(Number(form.duration)) && Number(form.duration) > 0))
    errors.duration = "Escribí los minutos con un número entero.";

  const hasAmount = !["free", "on_request"].includes(form.priceType);
  const amount = Number(form.priceAmount);
  if (hasAmount && !(form.priceAmount && amount > 0 && amount < 1e9))
    errors.priceAmount = "Escribí un precio mayor a cero, o elegí Gratis o A consultar.";
  if (form.priceBand && !["1", "2", "3", "4"].includes(form.priceBand))
    errors.priceBand = "Elegí un nivel de la lista.";
  if (publishing && hasAmount && !form.priceBand)
    errors.priceBand = "Elegí un nivel. Lo usa el filtro de precios.";

  if (form.bookingMethod === "external_link" && !isWebAddress(form.bookingTarget))
    errors.bookingTarget = "Pegá la dirección completa, con https://.";
  if (["whatsapp", "phone"].includes(form.bookingMethod) && !parsePhone(form.bookingTarget))
    errors.bookingTarget = "Usá el código de país. Por ejemplo: +598 99 123 456";

  const schedule = scheduleError(form.schedule);
  if (schedule) errors.schedule = schedule;
  if (publishing) {
    if (!form.description) errors.description = "Falta la descripción.";
    if (!form.source) errors.source = "Anotá de dónde salieron los datos.";
    if (!form.verifiedAt && !form.verifiedNow)
      errors.verifiedNow = "Confirmá los datos antes de publicar.";
    const future = form.schedule.some((x) => scheduleDates(x).some((date) => date >= today));
    if (!schedule && form.kind === "event" && !future)
      errors.schedule = "Un evento necesita al menos una fecha futura.";
  }
  return errors;
}

/** Convierte una ficha ya validada a lo que espera la función save_listing de la base. */
export function toListingPayload(form: ListingForm) {
  const hasAmount = !["free", "on_request"].includes(form.priceType);
  const coordinates = parseCoordinates(form.venueCoordinates);
  return {
    id: form.id,
    status: form.status,
    kind: form.kind,
    slug: slugify(form.title),
    title: form.title,
    description: form.description,
    locality: form.locality,
    category: form.category,
    venue: {
      id: form.venueId || null,
      slug: slugify(form.venueName),
      name: form.venueName,
      address: form.venueAddress || null,
      website_url: form.venueWebsite || null,
      instagram: form.venueInstagram.replace(/^@/, "") || null,
      lat: coordinates?.lat ?? null,
      lng: coordinates?.lng ?? null,
    },
    duration_min: form.duration ? Number(form.duration) : null,
    price_type: form.priceType,
    price_amount: hasAmount ? Number(form.priceAmount) : null,
    currency: hasAmount ? form.currency : null,
    price_band: form.priceType === "free" ? 0 : form.priceBand ? Number(form.priceBand) : null,
    booking_method: form.bookingMethod,
    booking_target:
      form.bookingMethod === "walk_in"
        ? null
        : form.bookingMethod === "external_link"
          ? form.bookingTarget
          : parsePhone(form.bookingTarget),
    source: form.source || null,
    verified_now: form.verifiedNow,
    // Una fecha suelta es una regla que empieza y termina el mismo día.
    schedule: form.schedule.map((x) => ({
      weekdays:
        x.mode === "once" ? [weekdayOf(x.date)] : [...new Set(x.weekdays)].sort((a, b) => a - b),
      start_time: x.startTime,
      valid_from: x.mode === "once" ? x.date : x.validFrom,
      valid_until: x.mode === "once" ? x.date : x.validUntil,
    })),
  };
}

/** A partir de cuántos días conviene volver a confirmar los datos. */
export const staleAfterDays = 30;
export function isStale(verifiedAt: string | null, now = Date.now()) {
  return !!verifiedAt && now - Date.parse(verifiedAt) > staleAfterDays * dayMs;
}
