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

const icons: Record<string, LucideIcon> = {
  Gastronomía: Utensils,
  Bodegas: Wine,
  Naturaleza: TreePine,
  Náutica: Waves,
  Eventos: Sun,
  Bienestar: Sparkles,
};
/**
 * Ocupa el lugar de la foto mientras la ficha no tenga una con permiso del establecimiento.
 * No se usa una imagen ilustrativa: parecería una foto del lugar.
 */
export function CategoryVisual({ category }: { category: string }) {
  const Icon = icons[category] ?? Compass;
  return (
    <span className="category-visual" aria-hidden="true">
      <Icon size={44} strokeWidth={1} />
    </span>
  );
}
