import { getCookie, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";

const VISIT = "bruma_visit";
const QR = "bruma_qr";
const options = {
  httpOnly: true,
  secure: !import.meta.env.DEV,
  sameSite: "lax",
  path: "/",
  maxAge: 24 * 60 * 60, // Un día: quien escanea a la mañana puede reservar a la noche.
} as const;

/** Número al azar que une los pasos de una misma visita. No dice quién es la persona. */
export function currentVisit(): string {
  const saved = z.uuid().safeParse(getCookie(VISIT));
  if (saved.success) return saved.data;
  const id = crypto.randomUUID();
  setCookie(VISIT, id, options);
  return id;
}
export function rememberQr(code: string) {
  setCookie(QR, code, options);
}
export function currentQr(): string | null {
  return getCookie(QR) ?? null;
}
