import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Heart, MapPin, Star, CalendarDays } from "lucide-react";
import { dateLabel, priceLabel, type Experience } from "@/lib/catalog";
import { useSession } from "./session";
export function ExperienceCard({ item, event = false }: { item: Experience; event?: boolean }) {
  const { favorites, toggleFavorite } = useSession();
  const saved = favorites.includes(item.id);
  return (
    <article className="experience-card">
      <div className="card-photo">
        <Link to="/experiencia/$id" params={{ id: item.id }} aria-label={`Ver ${item.name}`}>
          <img src={item.image} alt={item.name} loading="lazy" />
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
        {event && (
          <span className="event-date">
            <b>{new Date(`${item.date}T12:00:00`).getDate()}</b>
            <span>
              {new Date(`${item.date}T12:00:00`)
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
        <span>
          <Star size={12} fill="currentColor" /> {item.rating}
        </span>
      </div>
      <Link to="/experiencia/$id" params={{ id: item.id }}>
        <h3>{item.name}</h3>
      </Link>
      <p className="card-venue">{item.venue}</p>
      {event && (
        <p className="card-time">
          <CalendarDays size={14} /> {dateLabel(item.date)} · {item.time} h
        </p>
      )}
      <div className="card-bottom">
        <span>
          {item.price !== 0 && <small>Desde </small>}
          <b>{priceLabel(item.price)}</b>
          {item.price !== 0 && <small> / persona</small>}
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
