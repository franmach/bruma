import type { Experience } from "@/lib/catalog";

/** Una ficha de prueba. Cada prueba cambia solo lo que le importa. */
export const experience = (changes: Partial<Experience> = {}): Experience => ({
  id: "cabalgata",
  name: "Cabalgata",
  kind: "activity",
  description: "Dos horas a caballo.",
  category: "Naturaleza",
  location: "José Ignacio",
  venue: { name: "Haras de prueba", address: null, website: null, instagram: null },
  durationMin: 120,
  priceType: "per_person",
  priceAmount: 2500,
  currency: "UYU",
  priceBand: 2,
  bookingMethod: "whatsapp",
  bookingTarget: "+59899123456",
  verifiedAt: "2026-12-23T12:00:00Z",
  lat: -34.84,
  lng: -54.63,
  approximate: false,
  photos: [],
  dates: [
    { date: "2027-01-05", time: "17:00" },
    { date: "2027-01-07", time: "17:00" },
  ],
  ...changes,
});
