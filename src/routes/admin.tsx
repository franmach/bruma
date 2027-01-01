import { createFileRoute, Link, Outlet, redirect, useRouter } from "@tanstack/react-router";
import { checkAdmin, logout } from "@/lib/admin";

export const Route = createFileRoute("/admin")({
  // Corre antes de mostrar cualquier pantalla de /admin. Es comodidad, no seguridad: los datos
  // los protegen las funciones del servidor y los permisos de la base.
  beforeLoad: async () => {
    if (!(await checkAdmin())) throw redirect({ to: "/admin/ingresar" });
  },
  head: () => ({
    meta: [{ title: "Panel · Bruma" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const router = useRouter();
  return (
    <main className="container admin">
      <div className="admin-bar">
        <nav aria-label="Panel">
          <Link to="/admin" activeOptions={{ exact: true }}>
            Fichas
          </Link>
          <Link to="/admin/hoteles">Hoteles y QR</Link>
          <Link to="/admin/numeros">Números</Link>
        </nav>
        <button
          type="button"
          className="text-button"
          onClick={async () => {
            await logout();
            router.clearCache();
            await router.navigate({ to: "/admin/ingresar" });
          }}
        >
          Cerrar sesión
        </button>
      </div>
      <Outlet />
    </main>
  );
}
