import { describe, expect, it } from "vitest";
import FRAMES from "./photo-frames.json";
import { photoFrame } from "./photo-frame";

describe("photoFrame", () => {
  it("leaves a photo it does not know alone", () => {
    expect(photoFrame("/api/media/baru.webp")).toBeNull();
  });

  it("keeps every known laptop inside its box, on the same line", () => {
    for (const [url, [left, top, width, height]] of Object.entries(FRAMES) as [string, number[]][]) {
      const frame = photoFrame(url)!;
      const [x, y] = [...frame.transform.matchAll(/(-?[\d.]+)%/g)].map((match) => Number(match[1]) / 100) as [number, number];
      expect(x + frame.zoom * left!, url).toBeGreaterThanOrEqual(0);
      expect(x + frame.zoom * (left! + width!), url).toBeLessThanOrEqual(1);
      expect(y + frame.zoom * top!, url).toBeGreaterThanOrEqual(0);
      expect(y + frame.zoom * (top! + height!), url).toBeCloseTo(0.96, 2);
    }
  });
});
