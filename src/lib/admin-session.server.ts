import { isAuthRetryableFetchError, type Session } from "@supabase/supabase-js";
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";
import { createPublicClient, createUserClient } from "@/lib/supabase";

// La sesión vive en dos cookies "httpOnly": el navegador las manda en cada pedido, pero el
// JavaScript de la página no las puede leer. Un script malicioso no podría robarlas.
const ACCESS = "bruma_access"; // Prueba quién sos. Vence en una hora.
const REFRESH = "bruma_refresh"; // Sirve para pedir otra sin volver a escribir la contraseña.
const options = {
  httpOnly: true,
  secure: !import.meta.env.DEV,
  sameSite: "lax",
  path: "/",
} as const;

export function storeSession(session: Session) {
  setCookie(ACCESS, session.access_token, { ...options, maxAge: session.expires_in });
  setCookie(REFRESH, session.refresh_token, { ...options, maxAge: 30 * 24 * 60 * 60 });
}

export function clearSession() {
  deleteCookie(ACCESS, options);
  deleteCookie(REFRESH, options);
}

export function currentAccessToken() {
  return getCookie(ACCESS);
}

/** Devuelve un cliente si el token es de un administrador, o null si no lo es o venció. */
export async function adminClientFor(accessToken: string) {
  const client = createUserClient(accessToken);
  const { data, error, status } = await client.rpc("is_admin");
  if (!error) return data === true ? client : null;
  if (status === 401) return null;
  throw new Error("No se pudo comprobar el permiso de administrador", { cause: error });
}

/** Cliente del administrador que hace este pedido. Renueva la sesión si hace falta. */
export async function getAdminClient() {
  const access = getCookie(ACCESS);
  if (access) {
    const client = await adminClientFor(access);
    if (client) return client;
  }
  const refresh = getCookie(REFRESH);
  if (!refresh) return null;
  const { data, error } = await createPublicClient().auth.refreshSession({
    refresh_token: refresh,
  });
  if (error && isAuthRetryableFetchError(error)) throw error;
  if (!data.session) {
    clearSession();
    return null;
  }
  storeSession(data.session);
  return adminClientFor(data.session.access_token);
}

/** Para las funciones que leen o escriben fichas: sin administrador, no siguen. */
export async function requireAdminClient() {
  const client = await getAdminClient();
  if (!client) throw new Error("Tu sesión venció. Volvé a ingresar.");
  return client;
}
