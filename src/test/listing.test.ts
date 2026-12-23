import { describe, expect, it } from "vitest";
import {
  emptyListing,
  emptySchedule,
  parseCoordinates,
  parsePhone,
  scheduleDates,
  slugify,
  toListingPayload,
  validateListing,
  type ListingForm,
} from "@/lib/listing";

const weekly = {
  ...emptySchedule,
  weekdays: [2, 4],
  startTime: "17:00",
  validFrom: "2027-01-01",
  validUntil: "2027-01-31",
};
const draft: ListingForm = {
  ...emptyListing,
  title: "Cabalgata al atardecer",
  locality: "jose-ignacio",
  category: "naturaleza",
  venueName: "Establecimiento de prueba",
  priceAmount: "2500",
  bookingTarget: "+598 99 123 456",
};
const ready: ListingForm = {
  ...draft,
  status: "published",
  description: "Dos horas a caballo.",
  priceBand: "3",
  source: "Llamada",
  verifiedNow: true,
};
const today = "2026-12-23";

describe("Fichas del panel", () => {
  it("permite un borrador incompleto, pero no publicarlo", () => {
    expect(validateListing(draft, today)).toEqual({});
    expect(Object.keys(validateListing({ ...draft, status: "published" }, today)).sort()).toEqual([
      "description",
      "priceBand",
      "source",
      "verifiedNow",
    ]);
    expect(validateListing(ready, today)).toEqual({});
  });
  it("no publica un evento sin fechas futuras", () => {
    const event = { ...ready, kind: "event" as const };
    const on = (date: string) => ({
      ...event,
      schedule: [{ ...emptySchedule, mode: "once" as const, date, startTime: "21:00" }],
    });
    expect(validateListing(event, today).schedule).toBeDefined();
    expect(validateListing(on("2026-12-22"), today).schedule).toBeDefined();
    expect(validateListing(on("2026-12-23"), today).schedule).toBeUndefined();
  });
  it("calcula las fechas de una regla semanal", () => {
    const dates = scheduleDates(weekly);
    expect(dates).toHaveLength(8);
    expect(dates.slice(0, 2)).toEqual(["2027-01-05", "2027-01-07"]);
  });
  it("rechaza horarios sin días, al revés o demasiado largos", () => {
    for (const change of [
      { weekdays: [] },
      { validUntil: "2026-12-01" },
      { validUntil: "2030-01-01" },
      { startTime: "" },
    ])
      expect(
        validateListing({ ...draft, schedule: [{ ...weekly, ...change }] }, today).schedule,
      ).toBeDefined();
  });
  it("exige teléfonos con código de país y enlaces web", () => {
    expect(parsePhone("+598 99 123-456")).toBe("+59899123456");
    expect(parsePhone("099 123 456")).toBeNull();
    const link = { ...draft, bookingMethod: "external_link" as const };
    expect(
      validateListing({ ...link, bookingTarget: "javascript:alert(1)" }, today).bookingTarget,
    ).toBeDefined();
    expect(
      validateListing({ ...link, bookingTarget: "https://ejemplo.com" }, today).bookingTarget,
    ).toBeUndefined();
  });
  it("prepara lo que recibe la base", () => {
    const payload = toListingPayload({
      ...ready,
      priceType: "free",
      venueCoordinates: "-34.84, -54.63",
      schedule: [{ ...emptySchedule, mode: "once", date: "2027-01-03", startTime: "10:00" }],
    });
    expect(payload).toMatchObject({
      slug: "cabalgata-al-atardecer",
      booking_target: "+59899123456",
      price_amount: null,
      currency: null,
      price_band: 0,
      venue: { id: null, lat: -34.84, lng: -54.63 },
      schedule: [
        // Domingo es 7, igual que en PostgreSQL.
        { weekdays: [7], valid_from: "2027-01-03", valid_until: "2027-01-03" },
      ],
    });
  });
  it("arma enlaces sin tildes y lee coordenadas", () => {
    expect(slugify("  Náutica & Ñandúes ")).toBe("nautica-nandues");
    expect(parseCoordinates("-34.8412, -54.6321")).toEqual({ lat: -34.8412, lng: -54.6321 });
    expect(parseCoordinates("José Ignacio")).toBeNull();
    expect(parseCoordinates("-134, 10")).toBeNull();
  });
});
