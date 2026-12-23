import { Link, useRouterState } from "@tanstack/react-router";
import { Heart, Menu, X, ArrowUpRight, Sun, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { useSession } from "./session";
export function Logo() {
  return (
    <span className="brand">
      bruma
      <span className="brand-sun">
        <Sun size={18} strokeWidth={1.2} />
      </span>
      <span className="brand-sub">EL ESTE, A TU RITMO</span>
    </span>
  );
}
export function Header() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const { favorites } = useSession();
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    setReady(true);
  }, []);
  useEffect(() => {
    setOpen(false);
  }, [path]);
  return (
    <header className="site-header" data-testid={ready ? "app-ready" : "app-loading"}>
      <div className="header-inner">
        <Link to="/" aria-label="Bruma, inicio">
          <Logo />
        </Link>
        <nav className="desktop-nav" aria-label="Navegación principal">
          <Link to="/explorar" activeProps={{ className: "active" }}>
            Explorar
          </Link>
          <Link to="/explorar" search={{ category: "Eventos" }}>
            Eventos
          </Link>
          <Link to="/explorar" search={{ category: "Gastronomía" }}>
            Restaurantes
          </Link>
          <Link to="/explorar" search={{ category: "Naturaleza" }}>
            Actividades
          </Link>
        </nav>
        <div className="header-actions">
          <Link
            to="/explorar"
            search={{ saved: true }}
            className="favorite-nav"
            aria-label={`Mis favoritos (${favorites.length})`}
          >
            <Heart size={19} />
            {favorites.length > 0 && <span>{favorites.length}</span>}
          </Link>
          <span className="header-divider" />
          <Link to="/publicar" className="publish-nav">
            Publicar experiencia <ArrowUpRight size={16} />
          </Link>
          <button
            className="icon-button menu-toggle"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Navegación móvil">
          <Link to="/explorar">Explorar experiencias</Link>
          <Link to="/explorar" search={{ category: "Eventos" }}>
            Próximos eventos
          </Link>
          <Link to="/explorar" search={{ category: "Gastronomía" }}>
            Restaurantes
          </Link>
          <Link to="/explorar" search={{ category: "Naturaleza" }}>
            Actividades
          </Link>
          <Link to="/publicar">Publicar una experiencia</Link>
        </nav>
      )}
    </header>
  );
}
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-top">
        <div>
          <Link to="/" aria-label="Bruma, inicio">
            <Logo />
          </Link>
          <p>
            Menos buscar. Más descubrir.
            <br />
            El este uruguayo, a tu ritmo.
          </p>
        </div>
        <div className="footer-links">
          <Link to="/explorar">
            Explorá la región <ArrowUpRight size={15} />
          </Link>
          <Link to="/publicar">
            Para establecimientos <ArrowUpRight size={15} />
          </Link>
          <span>
            <MapPin size={14} /> Maldonado, Uruguay
          </span>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Bruma. Hecho para descubrir.</span>
        <span>Prototipo de demostración · Sin reservas ni pagos reales</span>
      </div>
      <p className="container demo-note">
        Los establecimientos mencionados son referencias de la región. Eventos, fechas, precios,
        reseñas y disponibilidad son ficticios; las imágenes son ilustrativas generadas para esta
        demostración. Bruma no está afiliada a los establecimientos.
      </p>
    </footer>
  );
}
