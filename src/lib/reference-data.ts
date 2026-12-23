import { getRouteApi } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { categories, coordinates, locations } from "@/lib/catalog";
import { createPublicClient } from "@/lib/supabase";

export interface Locality {
  name: string;
  lat: number;
  lng: number;
}
export interface ReferenceData {
  localities: Locality[];
  categories: string[];
}

/** Copia fija para que el sitio siga funcionando si la base no responde. */
export const fallbackReferenceData: ReferenceData = {
  localities: locations.map((name) => {
    const [lat, lng] = coordinates[name]!;
    return { name, lat, lng };
  }),
  categories: categories.filter((x) => x !== "Todas"),
};

export async function loadReferenceData(client = createPublicClient()): Promise<ReferenceData> {
  try {
    const signal = AbortSignal.timeout(3000);
    const [localities, categoryRows] = await Promise.all([
      client.from("localities").select("name, lat, lng").order("sort_order").abortSignal(signal),
      client.from("categories").select("name").order("sort_order").abortSignal(signal),
    ]);
    const error = localities.error ?? categoryRows.error;
    if (error) throw error;
    if (!localities.data?.length || !categoryRows.data?.length) {
      throw new Error("La base no devolvió localidades o categorías");
    }
    return {
      localities: localities.data as Locality[],
      categories: (categoryRows.data as { name: string }[]).map((x) => x.name),
    };
  } catch (error) {
    console.error("No se pudieron leer localidades y categorías. Se usa la copia fija.", error);
    return fallbackReferenceData;
  }
}

// Función de servidor: se llama como una función común, pero corre en el servidor. Desde el
// navegador viaja como un pedido HTTP. Cumple el papel de un endpoint de un controlador.
export const getReferenceData = createServerFn({ method: "GET" }).handler(() =>
  loadReferenceData(),
);

const rootRoute = getRouteApi("__root__");
/** Localidades y categorías que cargó la ruta raíz. */
export function useReferenceData(): ReferenceData {
  return rootRoute.useLoaderData();
}
