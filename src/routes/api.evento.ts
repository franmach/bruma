import { createFileRoute } from "@tanstack/react-router";
import { createPublicClient } from "@/lib/supabase";
import { isRobot, trackSchema } from "@/lib/tracking";
import { currentQr, currentVisit } from "@/lib/visit.server";

// Recibe los avisos de track(). Siempre responde vacío: la página no espera nada de acá.
export const Route = createFileRoute("/api/evento")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // Otro sitio podría mandar avisos desde el navegador de sus visitantes.
        const site = request.headers.get("sec-fetch-site");
        if (site && site !== "same-origin") return new Response(null, { status: 403 });
        const body = trackSchema.safeParse(await request.json().catch(() => null));
        if (!body.success) return new Response(null, { status: 400 });
        if (isRobot(request.headers.get("user-agent"))) return new Response(null, { status: 204 });
        const { error } = await createPublicClient().rpc("track_event", {
          p_type: body.data.type,
          p_session: currentVisit(),
          p_slug: body.data.slug,
          p_qr: currentQr(),
          p_code: body.data.code ?? null,
        });
        if (error) console.error("No se pudo registrar el evento", error);
        return new Response(null, { status: 204 });
      },
    },
  },
});
