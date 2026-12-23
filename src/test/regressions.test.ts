import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter } from "@tanstack/react-router";
import { describe, expect, it, vi } from "vitest";
import { searchSchema, todayInUruguay } from "@/lib/catalog";
import { getListings } from "@/lib/public-listings";
import { routeTree } from "@/routeTree.gen";
import { experience } from "./fixtures";

// Estas pruebas no salen a la red: la ruta raíz recibe la copia fija.
vi.mock("@/lib/reference-data", async (original) => {
  const real = await original<typeof import("@/lib/reference-data")>();
  return { ...real, getReferenceData: async () => real.fallbackReferenceData };
});

vi.mock("@/lib/public-listings", async (original) => ({
  ...(await original<typeof import("@/lib/public-listings")>()),
  getListings: vi.fn(async () => ({ items: [experience()], failed: false })),
}));

describe("Fecha de hoy", () => {
  it("usa el día de Uruguay, no el del servidor", () => {
    // A las 02:00 UTC del 24, en Uruguay todavía son las 23:00 del 23.
    expect(todayInUruguay(new Date("2026-12-24T02:00:00Z"))).toBe("2026-12-23");
    expect(todayInUruguay(new Date("2026-12-24T03:00:00Z"))).toBe("2026-12-24");
  });
});

describe("Enlaces de búsqueda", () => {
  it("ignora los valores inválidos y conserva el resto", () => {
    const search = searchSchema.parse({ level: "abc", date: "ayer", location: "Garzón" });
    expect(search.level).toBeUndefined();
    expect(search.date).toBeUndefined();
    expect(search.location).toBe("Garzón");
  });
  it("conserva los valores válidos", () => {
    const search = { level: 2, date: "2027-01-05", saved: true };
    expect(searchSchema.parse(search)).toMatchObject(search);
  });
});

describe("Ficha inexistente", () => {
  const statusOf = async (path: string) => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
      history: createMemoryHistory({ initialEntries: [path] }),
    });
    await router.load();
    return router.state.matches.at(-1)?.status;
  };
  it("se informa como no encontrada", async () => {
    expect(await statusOf("/experiencia/noexiste")).toBe("notFound");
    expect(await statusOf("/experiencia/cabalgata")).toBe("success");
  });
  it("si la base no responde, es un error y no un 404", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(getListings).mockResolvedValueOnce({ items: [], failed: true });
    expect(await statusOf("/experiencia/cabalgata")).toBe("error");
  });
});
