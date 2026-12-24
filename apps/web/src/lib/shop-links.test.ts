import { describe, expect, it } from "vitest";
import { shopLinks, storeName } from "./shop-links";
import type { PriceObservation } from "./types";

const price = (p: Partial<PriceObservation>): PriceObservation =>
  ({ condition: "baru", source_type: "marketplace", source_is_link: true, checked_on: "2026-10-01", ...p }) as PriceObservation;

describe("shopLinks", () => {
  it("shows only official stores for a condition that has one", () => {
    const links = shopLinks([
      {
        title: "A",
        prices: [
          price({ source: "https://www.tokopedia.com/some-shop/laptop-a" }),
          price({ source: "https://store.acer.com/en-id/laptop-a", source_type: "toko_resmi" }),
        ],
      },
    ]);
    expect(links.map((l) => l.store)).toEqual(["Acer Store"]);
  });

  it("falls back to marketplace per condition, and drops sources that are not shops", () => {
    const links = shopLinks([
      {
        title: "A",
        prices: [
          price({ source: "https://store.acer.com/x", source_type: "toko_resmi" }),
          price({ condition: "bekas", source: "https://www.tokopedia.com/seller-b/laptop-a-bekas" }),
          price({ condition: "bekas", source: "https://poinxtra.cimbniaga.co.id/TD/1/laptop" }),
          price({ condition: "bekas", source: "Toko offline di Mangga Dua", source_is_link: false }),
        ],
      },
    ]);
    expect(links.map((l) => [l.condition, l.kind, l.store])).toEqual([
      ["baru", "toko_resmi", "Acer Store"],
      ["bekas", "marketplace", "Tokopedia · seller-b"],
    ]);
  });

  it("drops search pages when a listing exists, removes duplicates and keeps at most three per condition", () => {
    const urls = ["https://www.tokopedia.com/find/laptop-a", "https://www.tokopedia.com/s1/a", "https://www.tokopedia.com/s1/a", "https://www.tokopedia.com/s2/a", "https://www.tokopedia.com/s3/a"];
    const links = shopLinks([{ title: "A", prices: urls.map((source) => price({ source })) }]);
    expect(links).toHaveLength(3);
    expect(links.map((l) => l.url)).not.toContain("https://www.tokopedia.com/find/laptop-a");
    expect(new Set(links.map((l) => l.url)).size).toBe(3);
  });

  it("keeps a single search page when that is all there is", () => {
    const links = shopLinks([{ title: "A", prices: [price({ source: "https://www.tokopedia.com/find/a" }), price({ source: "https://www.tokopedia.com/find/b" })] }]);
    expect(links.map((l) => l.store)).toEqual(["Pencarian Tokopedia"]);
  });

  it("names stores in plain words", () => {
    expect(storeName(new URL("https://www.tokopedia.com/find/axioo-hype-10"))).toBe("Pencarian Tokopedia");
    expect(storeName(new URL("https://www.hp.com/id-id/shop/x.html"))).toBe("HP Store");
    expect(storeName(new URL("https://toko-baru.example/x"))).toBe("toko-baru.example");
  });
});
