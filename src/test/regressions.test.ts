import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter } from "@tanstack/react-router";
import { describe, expect, it, vi } from "vitest";
import { experiences, searchSchema, todayInUruguay, upcomingExperiences } from "@/lib/catalog";
import { routeTree } from "@/routeTree.gen";

// Estas pruebas no salen a la red: la ruta raíz recibe la copia fija.
vi.mock("@/lib/reference-data", async (original) => {
  const real = await original<typeof import("@/lib/reference-data")>();
  return { ...real, getReferenceData: async () => real.fallbackReferenceData };
});

const ids = (today: string) => upcomingExperiences(experiences, today).map((e) => e.id);

describe("Eventos pasados", () => {
  it("oculta los que ya pasaron y conserva el de hoy", () => {
    // "sunset" es el 19, "jazz" el 20 y "bikini" el 21 de diciembre.
    expect(ids("2026-12-20")).not.toContain("sunset");
    expect(ids("2026-12-20")).toContain("jazz");
    expect(ids("2026-12-20")).toContain("bikini");
  });
  it("mantiene las actividades que se repiten hasta que termina la temporada", () => {
    expect(ids("2027-03-31")).toContain("garzon");
    expect(ids("2027-04-01")).toEqual([]);
  });
  it("usa el día de Uruguay, no el del servidor", () => {
    // A las 02:00 UTC del 24, en Uruguay todavía son las 23:00 del 23.
    expect(todayInUruguay(new Date("2026-12-24T02:00:00Z"))).toBe("2026-12-23");
    expect(todayInUruguay(new Date("2026-12-24T03:00:00Z"))).toBe("2026-12-24");
  });
});

describe("Enlaces de búsqueda", () => {
  it("ignora los valores inválidos y conserva el resto", () => {
    const search = searchSchema.parse({ max: "abc", date: "ayer", location: "Garzón" });
    expect(search.max).toBeUndefined();
    expect(search.date).toBeUndefined();
    expect(search.location).toBe("Garzón");
  });
  it("conserva los valores válidos", () => {
    const search = { max: 2000, date: "2027-01-05", saved: true };
    expect(searchSchema.parse(search)).toMatchObject(search);
  });
});

describe("Ficha inexistente", () => {
  const isNotFound = async (path: string) => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
      history: createMemoryHistory({ initialEntries: [path] }),
    });
    await router.load();
    return router.state.matches.some((m) => m.status === "notFound");
  };
  it("se informa como no encontrada", async () => {
    expect(await isNotFound("/experiencia/noexiste")).toBe(true);
  });
  it("no afecta a una ficha real ni a una publicación de prueba", async () => {
    expect(await isNotFound("/experiencia/garzon")).toBe(false);
    expect(await isNotFound("/experiencia/demo-1234abcd")).toBe(false);
  });
});
