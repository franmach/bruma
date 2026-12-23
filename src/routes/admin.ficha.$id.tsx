import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { z } from "zod";
import { ListingEditor } from "@/components/bruma/listing-editor";
import { PhotoEditor } from "@/components/bruma/photo-editor";
import { getListingEditor } from "@/lib/admin";
import { emptyListing } from "@/lib/listing";

export const Route = createFileRoute("/admin/ficha/$id")({
  loader: async ({ params }) => {
    const isNew = params.id === "nueva";
    if (!isNew && !z.uuid().safeParse(params.id).success) throw notFound();
    const data = await getListingEditor({ data: { id: isNew ? null : params.id } });
    if (!isNew && !data.listing) throw notFound();
    return { ...data, listing: data.listing ?? emptyListing };
  },
  // Al volver a una ficha se lee de nuevo, para no editar una copia vieja.
  gcTime: 0,
  component: ListingPage,
});

function ListingPage() {
  const { photos, ...data } = Route.useLoaderData();
  return (
    <>
      <Link to="/admin" className="text-button">
        Volver a las fichas
      </Link>
      <ListingEditor key={JSON.stringify(data.listing)} {...data} />
      {data.listing.id ? (
        <PhotoEditor experienceId={data.listing.id} photos={photos} />
      ) : (
        <p className="admin-note">Guardá la ficha para poder agregarle fotos.</p>
      )}
    </>
  );
}
