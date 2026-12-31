// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { niceStep, priceChart } from "@/lib/price-chart";
import type { PriceHistoryGroup, ShopHistory } from "@/lib/types";
import { PriceHistory } from "./price-history";

const SHOP = "https://www.tokopedia.com/toko-contoh/laptop";

/** Made-up prices, only for these tests. */
function shop(checks: [string, number | null][], overrides: Partial<ShopHistory> = {}): ShopHistory {
  return {
    source: SHOP,
    source_is_link: true,
    checks: checks.map(([checked_on, price]) => ({ checked_on, price, low: price, stock: price === null ? "habis" : null })),
    enough_for_line: checks.filter(([, price]) => price !== null).length >= 3,
    ...overrides,
  };
}

function group(shops: ShopHistory[], overrides: Partial<PriceHistoryGroup> = {}): PriceHistoryGroup {
  return {
    variant_id: "contoh",
    condition: "baru",
    lowest: { price: 8_000_000, checked_on: "2030-01-15", stock: null, source: SHOP, source_is_link: true },
    last_checked: "2030-01-29",
    shops,
    ...overrides,
  };
}

const THREE: [string, number | null][] = [["2030-01-01", 9_000_000], ["2030-01-15", 8_000_000], ["2030-01-22", null], ["2030-01-29", 8_500_000]];

describe("priceChart", () => {
  it("spaces points by real days and keeps every price inside the plot", () => {
    const chart = priceChart([shop(THREE)])!;
    expect(chart.lines[0].points.map((point) => point.x)).toEqual([0, 50, 100]);
    expect(chart.lines[0].points.every((point) => point.y >= 0 && point.y <= 100)).toBe(true);
    expect(chart.ticks[0].y).toBe(100);
    expect(chart.ticks.at(-1)!.y).toBe(0);
  });

  it("draws nothing without a shop that has enough checks", () => {
    expect(priceChart([shop(THREE.slice(0, 2))])).toBeNull();
    expect(priceChart([])).toBeNull();
  });

  it("copes with a price that never moved", () => {
    const chart = priceChart([shop([["2030-01-01", 7e6], ["2030-01-08", 7e6], ["2030-01-15", 7e6]])])!;
    expect(chart.lines[0].points.every((point) => Number.isFinite(point.y))).toBe(true);
    expect(chart.ticks.length).toBeGreaterThan(1);
  });

  it("uses round steps", () => {
    expect([niceStep(1_000_000, 3), niceStep(2_500_000, 3), niceStep(300_000, 3)]).toEqual([500_000, 1_000_000, 100_000]);
  });
});

describe("PriceHistory", () => {
  it("shows price and date, but no line, after a single check", () => {
    render(<PriceHistory idPrefix="x" groups={[group([shop([["2030-01-15", 8_000_000]])])]} />);
    expect(screen.getByText("Rp8.000.000")).toBeInTheDocument();
    expect(screen.getByText(/Baru dicek sekali/)).toBeInTheDocument();
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("shows no line after two checks either, but does list them", () => {
    render(<PriceHistory idPrefix="x" groups={[group([shop(THREE.slice(0, 2))])]} />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText(/belum cukup/)).toBeInTheDocument();
    expect(screen.getAllByRole("row", { hidden: true })).toHaveLength(3);
  });

  it("draws a line from three checks, with the numbers in a table for screen readers", () => {
    render(<PriceHistory idPrefix="x" groups={[group([shop(THREE)])]} />);
    expect(screen.getByRole("img", { name: /Grafik harga di 1 toko, 1 Jan 2030 sampai 29 Jan 2030/ })).toBeInTheDocument();
    const table = screen.getByRole("table", { hidden: true });
    const rows = within(table).getAllByRole("row", { hidden: true }).slice(1);
    expect(rows).toHaveLength(4);
    expect(rows[0]).toHaveTextContent("29 Jan 2030");
    expect(rows[1]).toHaveTextContent("nggak tampil");
    expect(rows[1]).toHaveTextContent("habis");
  });

  it("keeps new and used apart and says when the lowest price was sold out", () => {
    const used = group([shop([["2030-01-15", 4_000_000]])], { condition: "bekas", lowest: { price: 4_000_000, checked_on: "2030-01-15", stock: "habis", source: "Titip teman", source_is_link: false } });
    render(<PriceHistory idPrefix="x" groups={[group([shop(THREE)]), used]} />);
    const block = screen.getByRole("region", { name: "Price history (bekas)" });
    expect(block).toHaveTextContent("Rp4.000.000 di Titip teman, 15 Jan 2030, tapi stoknya habis");
    expect(within(block).queryByRole("link")).toBeNull();
    expect(screen.getByRole("region", { name: "Price history (baru)" })).not.toHaveTextContent("Rp4.000.000");
  });

  it("renders nothing without any price", () => {
    const { container } = render(<PriceHistory idPrefix="x" groups={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
