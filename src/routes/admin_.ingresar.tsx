import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { checkAdmin, login } from "@/lib/admin";

export const Route = createFileRoute("/admin_/ingresar")({
  beforeLoad: async () => {
    if (await checkAdmin()) throw redirect({ to: "/admin" });
  },
  head: () => ({
    meta: [{ title: "Ingresar · Bruma" }, { name: "robots", content: "noindex" }],
  }),
  component: Login,
});

function Login() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // Hasta que React toma el control, el navegador enviaría el formulario por su cuenta.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const message = await login({
        data: { email: String(form.get("email")), password: String(form.get("password")) },
      });
      if (message) setError(message);
      else await router.navigate({ to: "/admin" });
    } catch {
      setError("No pudimos conectarnos. Probá de nuevo en un momento.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="container admin admin-login">
      <h1>Panel de Bruma</h1>
      <p>Para el equipo que carga y revisa las fichas.</p>
      <form method="post" onSubmit={submit}>
        <label className="form-field">
          Correo
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <label className="form-field">
          Contraseña
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error && (
          <p role="alert" className="admin-error">
            {error}
          </p>
        )}
        <button className="button button-primary" disabled={busy || !ready}>
          {busy ? "Ingresando…" : "Ingresar"}
        </button>
      </form>
    </main>
  );
}
