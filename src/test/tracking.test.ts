import { describe, expect, it } from "vitest";
import { newQrCode } from "@/lib/admin-hotels";
import { isRobot, trackSchema } from "@/lib/tracking";

describe("Medición", () => {
  it("no cuenta las vistas previas de los enlaces", () => {
    expect(isRobot("WhatsApp/2.23.20.0")).toBe(true);
    expect(isRobot("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(isRobot(null)).toBe(true);
    expect(isRobot("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1")).toBe(
      false,
    );
  });
  it("solo acepta vistas y toques, con códigos bien formados", () => {
    expect(
      trackSchema.safeParse({ type: "booking_click", slug: "a", code: "BR-7K2M" }).success,
    ).toBe(true);
    expect(trackSchema.safeParse({ type: "qr_scan", slug: "a" }).success).toBe(false);
    expect(trackSchema.safeParse({ type: "booking_click", slug: "a", code: "x" }).success).toBe(
      false,
    );
  });
  it("genera códigos válidos para la base", () => {
    expect(newQrCode()).toMatch(/^[a-hjkmnp-z2-9]{6}$/);
  });
});
