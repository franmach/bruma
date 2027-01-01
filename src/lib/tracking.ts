import { z } from "zod";

export const trackSchema = z.object({
  type: z.enum(["experience_view", "booking_click"]),
  slug: z.string().min(1).max(120),
  code: z
    .string()
    .regex(/^BR-[A-Z0-9]{4}$/)
    .optional(),
});
export type TrackEvent = z.infer<typeof trackSchema>;

/**
 * Avisa al servidor que pasó algo. sendBeacon termina de enviarse aunque el teléfono salte a
 * WhatsApp. Si falla no se reintenta: medir nunca puede trabar una reserva.
 */
export function track(event: TrackEvent) {
  navigator.sendBeacon?.("/api/evento", JSON.stringify(event));
}

/** WhatsApp, Google y otros abren los enlaces para armar la vista previa. No son personas. */
export function isRobot(userAgent: string | null) {
  return (
    !userAgent ||
    /bot|crawl|spider|preview|facebookexternalhit|whatsapp|telegram|slack|skype/i.test(userAgent)
  );
}
