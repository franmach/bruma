import { createClient } from "@supabase/supabase-js";

// Estos dos valores son públicos: viajan al navegador de cualquier visitante. Lo que protege los
// datos son los permisos de la base (RLS y grants), no mantener esta clave en secreto.
// La clave secreta ("sb_secret_…") nunca va en el repositorio.
const url: string =
  import.meta.env["VITE_SUPABASE_URL"] ?? "https://tosgeudpfwaepoxkvnln.supabase.co";
const publishableKey: string =
  import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ??
  "sb_publishable_6vhAB1waHdA-xXCG-cpzWg_AwjYawf6";

export const photoBucket = "fotos";
/** Dirección pública de una foto guardada en Supabase Storage. */
export const photoUrl = (path: string) => `${url}/storage/v1/object/public/${photoBucket}/${path}`;

/** Cliente para leer datos públicos, con los permisos de un visitante sin sesión. */
export function createPublicClient() {
  return createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Cliente con los permisos de una persona que inició sesión. La base decide qué puede hacer. */
export function createUserClient(accessToken: string) {
  return createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}
