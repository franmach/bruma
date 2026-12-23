import {
  Compass,
  Sparkles,
  Sun,
  TreePine,
  Utensils,
  Waves,
  Wine,
  type LucideIcon,
} from "lucide-react";
import type { Experience } from "@/lib/catalog";

const icons: Record<string, LucideIcon> = {
  Gastronomía: Utensils,
  Bodegas: Wine,
  Naturaleza: TreePine,
  Náutica: Waves,
  Eventos: Sun,
  Bienestar: Sparkles,
};
/**
 * Foto de portada. Sin una con permiso del establecimiento, muestra el ícono de la categoría.
 * No se usa una imagen ilustrativa: parecería una foto del lugar.
 */
export function ExperienceVisual({ item }: { item: Experience }) {
  const cover = item.photos[0];
  if (cover) return <img src={cover.url} alt={cover.alt} loading="lazy" />;
  const Icon = icons[item.category] ?? Compass;
  return (
    <span className="category-visual" aria-hidden="true">
      <Icon size={44} strokeWidth={1} />
    </span>
  );
}
