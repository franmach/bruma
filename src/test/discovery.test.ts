import { describe, expect, it } from "vitest";
import {
  experiences,
  locations,
  filterExperiences,
  availableOn,
  bookingTotal,
} from "@/lib/catalog";
import { validatePublication, validatePhotos, type PublicationInput } from "@/lib/publication";
describe("Reglas de descubrimiento", () => {
  it("ofrece al menos 15 experiencias en las ocho localidades", () => {
    expect(experiences.length).toBeGreaterThanOrEqual(15);
    for (const location of locations)
      expect(experiences.some((e) => e.location === location)).toBe(true);
  });
  it("muestra únicamente experiencias de la localidad seleccionada", () => {
    const result = filterExperiences(experiences, { location: "José Ignacio" });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((e) => e.location === "José Ignacio")).toBe(true);
  });
  it("filtra simultáneamente fecha, categoría y precio", () => {
    const result = filterExperiences(experiences, {
      date: "2027-01-05",
      category: "Gastronomía",
      max: 2200,
    });
    expect(result.map((e) => e.id).sort()).toEqual(["farm", "maldonado"]);
  });
  it("los eventos de una sola fecha no aparecen en otros días", () => {
    const event = experiences.find((e) => e.id === "sunset")!;
    expect(availableOn(event, "2026-12-19")).toBe(true);
    expect(availableOn(event, "2027-01-05")).toBe(false);
  });
  it("las actividades recurrentes están disponibles durante la temporada demo", () => {
    const recurring = experiences.find((e) => e.id === "marismo")!;
    expect(availableOn(recurring, "2027-01-05")).toBe(true);
    expect(availableOn(recurring, "2027-04-01")).toBe(false);
  });
  it("devuelve un estado vacío cuando la combinación no existe", () => {
    expect(filterExperiences(experiences, { location: "Piriápolis", category: "Bodegas" })).toEqual(
      [],
    );
  });
  it("filtra los favoritos sin incluir otras experiencias", () => {
    expect(filterExperiences(experiences, { saved: true }, ["garzon"]).map((e) => e.id)).toEqual([
      "garzon",
    ]);
  });
  it("ordena por precio y popularidad", () => {
    const prices = filterExperiences(experiences, { sort: "precio" }).map((e) => e.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    const reviews = filterExperiences(experiences, { sort: "popularidad" }).map((e) => e.reviews);
    expect(reviews).toEqual([...reviews].sort((a, b) => b - a));
  });
  it("calcula el total de la reserva simulada sin exceder ocho personas", () => {
    expect(bookingTotal(2400, 2)).toBe(4800);
    expect(bookingTotal(2400, 20)).toBe(19200);
    expect(bookingTotal(0, 2)).toBe(0);
  });
});
const valid: PublicationInput = {
  venue: "Bodega de prueba",
  name: "Degustación",
  description: "Un encuentro entre viñedos.",
  category: "Bodegas",
  location: "Garzón",
  date: "2027-01-05",
  time: "18:00",
  price: "1200",
  capacity: "8",
  url: "",
};
describe("Publicación de demostración", () => {
  it("admite una publicación completa y una experiencia gratis", () => {
    expect(validatePublication(valid)).toEqual([]);
    expect(validatePublication({ ...valid, price: "0" })).toEqual([]);
  });
  it("exige el nombre, establecimiento y descripción", () => {
    expect(
      validatePublication({ ...valid, venue: " ", name: "", description: "" }).length,
    ).toBeGreaterThan(0);
  });
  it("rechaza precios negativos y capacidad fuera del límite", () => {
    expect(validatePublication({ ...valid, price: "-1" }).length).toBeGreaterThan(0);
    expect(validatePublication({ ...valid, capacity: "9" }).length).toBeGreaterThan(0);
  });
  it("solo acepta enlaces http y https", () => {
    expect(validatePublication({ ...valid, url: "javascript:alert(1)" }).length).toBeGreaterThan(0);
    expect(validatePublication({ ...valid, url: "https://example.com/reservas" })).toEqual([]);
  });
  it("limita las fotografías a cinco archivos de imagen de hasta 5 MB", () => {
    expect(validatePhotos([{ type: "image/jpeg", size: 5000 }])).toBe("");
    expect(
      validatePhotos(Array.from({ length: 6 }, () => ({ type: "image/png", size: 5000 }))),
    ).not.toBe("");
    expect(validatePhotos([{ type: "application/pdf", size: 5000 }])).not.toBe("");
    expect(validatePhotos([{ type: "image/jpeg", size: 6 * 1024 * 1024 }])).not.toBe("");
  });
});
