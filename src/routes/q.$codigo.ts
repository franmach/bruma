import { createFileRoute } from "@tanstack/react-router";
import { createPublicClient } from "@/lib/supabase";
import { isRobot } from "@/lib/tracking";
import { currentVisit, rememberQr } from "@/lib/visit.server";

// Destino de los QR impresos. Registra el escaneo y abre la búsqueda en la localidad del hotel.
// El QR nunca lleva directo a /explorar: así se puede cambiar el destino sin reimprimir.
export const Route = createFileRoute("/q/$codigo")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const code = params.codigo.toLowerCase();
        let target = "/explorar";
        if (/^[a-z0-9]{4,12}$/.test(code) && !isRobot(request.headers.get("user-agent"))) {
          const { data, error } = await createPublicClient()
            .rpc("scan_qr", { p_code: code, p_session: currentVisit() })
            .abortSignal(AbortSignal.timeout(3000));
          if (error) console.error("No se pudo registrar el escaneo", error);
          if (data) {
            rememberQr(code);
            target += `?${new URLSearchParams({ location: data as string })}`;
          }
        }
        // Código desconocido o base caída: igual se abre la búsqueda, sin localidad.
        return new Response(null, {
          status: 302,
          headers: { location: target, "cache-control": "no-store" },
        });
      },
    },
  },
});
