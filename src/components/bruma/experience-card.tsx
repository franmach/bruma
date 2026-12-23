import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Heart, MapPin, CalendarDays } from "lucide-react";
import { dateLabel, priceLabel, priceUnit, type Experience } from "@/lib/catalog";
import { CategoryVisual } from "./category-visual";
import { useSession } from "./session";
export function ExperienceCard({ item }: { item: Experience }) {
  const { favorites, toggleFavorite } = useSession();
  const saved = favorites.includes(item.id);
  const next = item.dates[0];
  return (
    <article className="experience-card">
      <div className="card-photo">
        <Link to="/experiencia/$id" params={{ id: item.id }} aria-label={`Ver ${item.name}`}>
          <CategoryVisual category={item.category} />
        </Link>
        <span className="category-tag">{item.category}</span>
        <button
          className={`save-button ${saved ? "is-saved" : ""}`}
          aria-label={`${saved ? "Quitar" : "Guardar"} ${item.name}`}
          aria-pressed={saved}
          onClick={() => toggleFavorite(item.id)}
        >
          <Heart size={18} fill={saved ? "currentColor" : "none"} />
        </button>
        {item.kind === "event" && next && (
          <span className="event-date">
            <b>{new Date(`${next.date}T12:00:00`).getDate()}</b>
            <span>
              {new Date(`${next.date}T12:00:00`)
                .toLocaleDateString("es", { month: "short" })
                .replace(".", "")}
            </span>
          </span>
        )}
      </div>
      <div className="card-meta">
        <span>
          <MapPin size={13} /> {item.location}
        </span>
      </div>
      <Link to="/experiencia/$id" params={{ id: item.id }}>
        <h3>{item.name}</h3>
      </Link>
      <p className="card-venue">{item.venue.name}</p>
      <p className="card-time">
        <CalendarDays size={14} />{" "}
        {next ? `${dateLabel(next.date)} · ${next.time} h` : "Fecha a coordinar"}
        {item.dates.length > 1 && " · y más fechas"}
      </p>
      <div className="card-bottom">
        <span>
          {item.priceType === "from" && <small>Desde </small>}
          <b>{priceLabel(item)}</b> <small>{priceUnit(item)}</small>
        </span>
        <Link
          to="/experiencia/$id"
          params={{ id: item.id }}
          aria-label={`Ver experiencia: ${item.name}`}
        >
          <ArrowUpRight size={20} />
        </Link>
      </div>
    </article>
  );
}
