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
        <Link to="/admin">Panel de Bruma</Link>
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
