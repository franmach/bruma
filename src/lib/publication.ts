export interface PublicationInput {
  venue: string;
  name: string;
  category: string;
  location: string;
  description: string;
  date: string;
  time: string;
  price: string;
  capacity: string;
  url: string;
}
export function validatePublication(data: PublicationInput) {
  const errors: string[] = [];
  if (!data.venue.trim() || !data.name.trim() || !data.description.trim())
    errors.push("Completá el establecimiento, el nombre y la descripción.");
  if (!data.date || !data.time) errors.push("Elegí una fecha y un horario.");
  const price = Number(data.price);
  const capacity = Number(data.capacity);
  if (!data.price.trim() || !Number.isFinite(price) || price < 0)
    errors.push("El precio debe ser un número igual o mayor a cero.");
  if (!data.capacity.trim() || !Number.isInteger(capacity) || capacity < 1 || capacity > 8)
    errors.push("La capacidad de esta demostración debe ser de 1 a 8 personas.");
  if (data.url.trim()) {
    try {
      const url = new URL(data.url);
      if (!["https:", "http:"].includes(url.protocol))
        errors.push("El enlace de reservas debe comenzar con https:// o http://.");
    } catch {
      errors.push("Ingresá un enlace de reservas válido.");
    }
  }
  return errors;
}
export function validatePhotos(files: Array<{ type: string; size: number }>) {
  if (files.length > 5) return "Podés seleccionar hasta 5 fotografías.";
  if (files.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type)))
    return "Usá fotografías JPG, PNG o WebP.";
  if (files.some((file) => file.size > 5 * 1024 * 1024))
    return "Cada fotografía debe pesar como máximo 5 MB.";
  return "";
}
