import { createClient } from "@supabase/supabase-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fallbackReferenceData, loadReferenceData } from "@/lib/reference-data";

/** Cliente real de Supabase con la red reemplazada por respuestas fijas. */
const clientWith = (respond: (table: string) => Response) =>
  createClient("https://base.test", "clave", {
    global: {
      fetch: async (input) => respond(new URL(String(input)).pathname.split("/").at(-1)!),
    },
  });
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

describe("Localidades y categorías", () => {
  afterEach(() => vi.restoreAllMocks());

  it("usa lo que devuelve la base", async () => {
    const client = clientWith((table) =>
      json(
        table === "localities"
          ? [{ name: "Cabo Polonio", lat: -34.4, lng: -53.8 }]
          : [{ name: "Bodegas" }],
      ),
    );
    expect(await loadReferenceData(client)).toEqual({
      localities: [{ name: "Cabo Polonio", lat: -34.4, lng: -53.8 }],
      categories: ["Bodegas"],
    });
  });
  it("usa la copia fija si la base falla, y deja registro", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const client = clientWith(() => json({ message: "permission denied" }, 401));
    expect(await loadReferenceData(client)).toEqual(fallbackReferenceData);
    expect(log).toHaveBeenCalledOnce();
  });
  it("usa la copia fija si la base responde vacía", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await loadReferenceData(clientWith(() => json([])))).toEqual(fallbackReferenceData);
  });
});
