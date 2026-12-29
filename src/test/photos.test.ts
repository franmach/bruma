import { describe, expect, it } from "vitest";
import { fitSize, isJpeg } from "@/lib/photos";

describe("Fotos", () => {
  it("achica al lado más largo y nunca agranda", () => {
    expect(fitSize(4000, 3000)).toEqual({ width: 1600, height: 1200 });
    expect(fitSize(3000, 4000)).toEqual({ width: 1200, height: 1600 });
    expect(fitSize(800, 600)).toEqual({ width: 800, height: 600 });
  });
  it("reconoce un JPEG por su contenido y no por su nombre", () => {
    expect(isJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe(true);
    expect(isJpeg(new TextEncoder().encode("<svg onload=alert(1)>"))).toBe(false);
    expect(isJpeg(new Uint8Array())).toBe(false);
  });
});
