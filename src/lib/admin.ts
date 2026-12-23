import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  adminClientFor,
  clearSession,
  currentAccessToken,
  getAdminClient,
  requireAdminClient,
  storeSession,
} from "@/lib/admin-session.server";
import { todayInUruguay } from "@/lib/catalog";
import {
  listingFormSchema,
  toListingPayload,
  validateListing,
  venueFields,
  type ListingErrors,
  type ListingForm,
  type ListingStatus,
  type VenueOption,
} from "@/lib/listing";
import type { AdminPhoto } from "@/lib/photos";
import { createPublicClient, photoUrl } from "@/lib/supabase";

// Todas las funciones del panel corren en el servidor. Cada una comprueba el permiso por su
// cuenta: ocultar una pantalla no protege nada, porque cualquiera puede llamar a la función.

export const login = createServerFn({ method: "POST" })
  .validator(z.object({ email: z.string().max(200), password: z.string().max(200) }))
  .handler(async ({ data }) => {
    const { data: auth, error } = await createPublicClient().auth.signInWithPassword(data);
    if (error?.status === 429) return "Hubo demasiados intentos. Esperá unos minutos.";
    if (error && (!error.status || error.status >= 500))
      return "No pudimos conectarnos. Probá de nuevo en un momento.";
    if (!auth.session) return "El correo o la contraseña no son correctos.";
    if (!(await adminClientFor(auth.session.access_token)))
      return "Esta cuenta no tiene permiso para usar el panel.";
    storeSession(auth.session);
    return null;
  });

export const logout = createServerFn({ method: "POST" }).handler(async () => {
  const token = currentAccessToken();
  clearSession();
  if (token) await createPublicClient().auth.admin.signOut(token, "local");
});

export const checkAdmin = createServerFn({ method: "GET" }).handler(
  async () => (await getAdminClient()) !== null,
);

export interface ListingRow {
  id: string;
  title: string;
  status: ListingStatus;
  verified_at: string | null;
  venues: { name: string };
  localities: { name: string };
  occurrences: { local_date: string }[];
}

export const listListings = createServerFn({ method: "GET" }).handler(async () => {
  const client = await requireAdminClient();
  const { data, error } = await client
    .from("experiences")
    .select(
      "id, title, status, verified_at, venues(name), localities(name), occurrences(local_date)",
    )
    // De cada ficha, solo la próxima fecha.
    .eq("occurrences.cancelled", false)
    .gte("occurrences.local_date", todayInUruguay())
    .order("local_date", { referencedTable: "occurrences" })
    .limit(1, { referencedTable: "occurrences" })
    .order("updated_at", { ascending: false })
    .overrideTypes<ListingRow[], { merge: false }>();
  if (error) throw new Error("No se pudieron leer las fichas", { cause: error });
  return data;
});

interface Option {
  slug: string;
  name: string;
}
interface ExperienceRecord {
  id: string;
  status: ListingStatus;
  kind: ListingForm["kind"];
  title: string;
  description: string;
  duration_min: number | null;
  price_type: ListingForm["priceType"];
  price_amount: number | null;
  currency: ListingForm["currency"] | null;
  price_band: number | null;
  booking_method: ListingForm["bookingMethod"];
  booking_target: string | null;
  source_url: string | null;
  verified_at: string | null;
  localities: { slug: string };
  categories: { slug: string };
  venues: VenueOption;
  experience_photos: { id: string; storage_path: string; alt: string; credit: string }[];
  schedule_rules: {
    weekdays: number[];
    start_time: string;
    valid_from: string;
    valid_until: string;
  }[];
}

const venueColumns = "id, name, address, website_url, instagram, lat, lng";

function toForm(record: ExperienceRecord): ListingForm {
  return {
    id: record.id,
    status: record.status,
    kind: record.kind,
    title: record.title,
    description: record.description,
    locality: record.localities.slug,
    category: record.categories.slug,
    ...venueFields(record.venues),
    duration: record.duration_min?.toString() ?? "",
    priceType: record.price_type,
    priceAmount: record.price_amount?.toString() ?? "",
    currency: record.currency ?? "UYU",
    priceBand: record.price_band ? String(record.price_band) : "",
    bookingMethod: record.booking_method,
    bookingTarget: record.booking_target ?? "",
    source: record.source_url ?? "",
    verifiedAt: record.verified_at,
    verifiedNow: false,
    schedule: record.schedule_rules.map((rule) => {
      const once = rule.valid_from === rule.valid_until;
      return {
        mode: once ? ("once" as const) : ("weekly" as const),
        date: once ? rule.valid_from : "",
        weekdays: once ? [] : rule.weekdays,
        startTime: rule.start_time.slice(0, 5),
        validFrom: once ? "" : rule.valid_from,
        validUntil: once ? "" : rule.valid_until,
      };
    }),
  };
}

/** Lo que necesita el formulario. Sin id, la ficha es nueva. listing es null si no existe. */
export const getListingEditor = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.uuid().nullable() }))
  .handler(async ({ data: { id } }) => {
    const client = await requireAdminClient();
    const [localities, categories, venues, record] = await Promise.all([
      client.from("localities").select("slug, name").order("sort_order"),
      client.from("categories").select("slug, name").order("sort_order"),
      client.from("venues").select(venueColumns).order("name"),
      id
        ? client
            .from("experiences")
            .select(
              `*, localities(slug), categories(slug), venues(${venueColumns}),
               schedule_rules(weekdays, start_time, valid_from, valid_until),
               experience_photos(id, storage_path, alt, credit)`,
            )
            .eq("id", id)
            .order("valid_from", { referencedTable: "schedule_rules" })
            .order("sort_order", { referencedTable: "experience_photos" })
            .maybeSingle()
        : { data: null, error: null },
    ]);
    const error = localities.error ?? categories.error ?? venues.error ?? record.error;
    if (error) throw new Error("No se pudo leer la ficha", { cause: error });
    const listing = record.data as unknown as ExperienceRecord | null;
    const photos: AdminPhoto[] = (listing?.experience_photos ?? []).map(
      ({ storage_path, ...photo }) => ({ ...photo, url: photoUrl(storage_path) }),
    );
    return {
      photos,
      localities: localities.data as Option[],
      categories: categories.data as Option[],
      venues: venues.data as VenueOption[],
      listing: listing && toForm(listing),
    };
  });

export type SaveResult = { id: string } | { errors: ListingErrors } | { message: string };

export const saveListing = createServerFn({ method: "POST" })
  .validator(listingFormSchema)
  .handler(async ({ data: form }): Promise<SaveResult> => {
    const client = await getAdminClient();
    if (!client) return { message: "Tu sesión venció. Ingresá en otra pestaña y volvé a guardar." };
    const errors = validateListing(form);
    if (Object.keys(errors).length) return { errors };
    const { data, error } = await client.rpc("save_listing", { p: toListingPayload(form) });
    if (error) {
      console.error("No se pudo guardar la ficha", error);
      // P0001 y P0002 son los mensajes escritos por nosotros en save_listing.
      const known = error.code === "P0001" || error.code === "P0002";
      return { message: known ? error.message : "No se pudo guardar. Probá de nuevo." };
    }
    return { id: data as string };
  });

export const archiveListing = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid() }))
  .handler(async ({ data: { id } }) => {
    const client = await requireAdminClient();
    const { data, error } = await client
      .from("experiences")
      .update({ status: "archived", updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("id");
    if (error || !data.length) throw new Error("No se pudo archivar", { cause: error });
  });
