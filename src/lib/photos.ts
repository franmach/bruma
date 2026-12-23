export interface Photo {
  url: string;
  alt: string;
  credit: string;
}
export interface AdminPhoto extends Photo {
  id: string;
}
export const maxPhotos = 8;
export const maxPhotoBytes = 2 * 1024 * 1024;
const maxSide = 1600;

/** Medidas finales: el lado más largo queda en 1600 px. Nunca agranda. */
export function fitSize(width: number, height: number) {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/**
 * Achica la foto en el navegador antes de subirla. Una foto de teléfono pesa varios MB; así
 * queda en unos cientos de KB. Al redibujarla se pierden también los datos ocultos del
 * archivo, como el lugar exacto donde se sacó.
 */
export async function shrinkPhoto(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const canvas = document.createElement("canvas");
  Object.assign(canvas, fitSize(bitmap.width, bitmap.height));
  const context = canvas.getContext("2d")!;
  // JPEG no tiene transparencia: sin fondo, lo transparente saldría negro.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No se pudo preparar la foto"))),
      "image/jpeg",
      0.82,
    ),
  );
}

/** Todo JPEG empieza con estos tres bytes. El tipo que declara el navegador se puede falsear. */
export function isJpeg(bytes: Uint8Array) {
  return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}
