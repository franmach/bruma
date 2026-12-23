import { describe, expect, it } from "vitest";
import { bookingCode, whatsappLink } from "@/lib/booking";
import { durationLabel, filterExperiences, priceLabel, priceUnit } from "@/lib/catalog";
import { experience } from "./fixtures";

const ride = experience();
const wine = experience({
  id: "degustacion",
  name: "Degustación",
  category: "Bodegas",
  location: "Garzón",
  priceBand: 4,
  dates: [{ date: "2027-01-02", time: "11:00" }],
});
const free = experience({
  id: "feria",
  name: "Feria",
  kind: "event",
  priceType: "free",
  priceAmount: null,
  currency: null,
  priceBand: 0,
  dates: [{ date: "2027-01-05", time: "19:00" }],
});
const arranged = experience({
  id: "paseo",
  name: "Paseo en velero",
  priceType: "on_request",
  priceAmount: null,
  currency: null,
  priceBand: null,
  dates: [],
});
const all = [arranged, free, ride, wine];
const ids = (filters: Parameters<typeof filterExperiences>[1], favorites?: string[]) =>
  filterExperiences(all, filters, favorites).map((e) => e.id);

describe("Búsqueda", () => {
  it("muestra solo lo que ocurre ese día en ese lugar", () => {
    expect(ids({ location: "José Ignacio", date: "2027-01-05" })).toEqual(["cabalgata", "feria"]);
    expect(ids({ location: "José Ignacio", date: "2027-01-06" })).toEqual([]);
  });
  it("combina categoría y nivel de precio", () => {
    expect(ids({ category: "Bodegas", level: 3 })).toEqual([]);
    expect(ids({ category: "Bodegas", level: 4 })).toEqual(["degustacion"]);
    expect(ids({ level: 0 })).toEqual(["feria"]);
  });
  it("sin precio conocido, no aparece al filtrar por precio", () => {
    expect(ids({ level: 4 })).not.toContain("paseo");
    expect(ids({})).toContain("paseo");
  });
  it("ordena por próxima fecha y deja al final las que se coordinan", () => {
    expect(ids({})).toEqual(["degustacion", "cabalgata", "feria", "paseo"]);
    expect(ids({ sort: "precio" })).toEqual(["feria", "cabalgata", "degustacion", "paseo"]);
  });
  it("filtra los favoritos y busca por texto", () => {
    expect(ids({ saved: true }, ["feria"])).toEqual(["feria"]);
    expect(ids({ q: "velero" })).toEqual(["paseo"]);
  });
});

describe("Precios", () => {
  it("se muestran en la moneda del establecimiento", () => {
    expect(priceLabel(ride)).toMatch(/^\$ 2.500$/);
    expect(priceLabel(experience({ currency: "USD", priceAmount: 100 }))).toBe("USD 100");
    expect(priceLabel(free)).toBe("Gratis");
    expect(priceLabel(arranged)).toBe("A consultar");
    expect(priceUnit(ride)).toBe("/ persona");
    expect(priceUnit(arranged)).toBe("");
    expect(durationLabel(90)).toBe("1 h 30 min");
  });
});

describe("Consulta por WhatsApp", () => {
  it("lleva experiencia, fecha, personas y código al número correcto", () => {
    const link = new URL(whatsappLink(ride, { when: ride.dates[0]!, guests: 3, code: "BR-7K2M" }));
    expect(link.origin + link.pathname).toBe("https://wa.me/59899123456");
    expect(link.searchParams.get("text")).toBe(
      'Hola, vi "Cabalgata" en Bruma y quiero consultar disponibilidad.\n' +
        "Fecha: 5 de enero, 17:00 h\nPersonas: 3\nCódigo: BR-7K2M",
    );
  });
  it("genera códigos sin letras que se confundan", () => {
    expect(bookingCode(new Uint8Array([0, 31, 32, 255]))).toBe("BR-A9A9");
    expect(bookingCode()).toMatch(/^BR-[A-HJ-NP-Z2-9]{4}$/);
  });
});
