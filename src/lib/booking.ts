import { dateLabel, type Experience, type ExperienceDate } from "@/lib/catalog";

/**
 * Código corto para que el establecimiento reconozca las consultas que llegan desde Bruma.
 * Sin letras ni números que se confundan, como O y 0.
 */
export function bookingCode(random = crypto.getRandomValues(new Uint8Array(4))) {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32: cada byte da un símbolo parejo
  return `BR-${Array.from(random, (x) => letters[x % letters.length]).join("")}`;
}

export function whatsappLink(
  item: Experience,
  { when, guests, code }: { when: ExperienceDate | null; guests: number; code: string },
) {
  const lines = [
    `Hola, vi "${item.name}" en Bruma y quiero consultar disponibilidad.`,
    when ? `Fecha: ${dateLabel(when.date)}, ${when.time} h` : "Fecha: a coordinar",
    `Personas: ${guests}`,
    ...(code ? [`Código: ${code}`] : []),
  ];
  const phone = (item.bookingTarget ?? "").replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
}
