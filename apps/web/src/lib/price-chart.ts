import type { ShopHistory } from "./types";

/** Where things go in the price chart, in percent of the plot, so the same numbers fit every screen width. */
export type ChartPoint = { x: number; y: number; price: number; day: string };
export type ChartLine = { source: string | null; points: ChartPoint[] };
export type Chart = { lines: ChartLine[]; ticks: { y: number; price: number }[]; from: string; to: string };

const DAY = 86_400_000;
const days = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / DAY;

/** A round step (1, 2 or 5 times a power of ten) that divides the range into at most `parts` pieces. */
export function niceStep(range: number, parts: number): number {
  const rough = range / parts;
  const power = 10 ** Math.floor(Math.log10(rough));
  return power * ([1, 2, 5, 10].find((factor) => factor * power >= rough) ?? 10);
}

/** Only shops with enough checks get a line (the API decides, see enough_for_line). Null when no shop has. */
export function priceChart(shops: ShopHistory[]): Chart | null {
  const series = shops
    .filter((shop) => shop.enough_for_line)
    .map((shop) => ({
      source: shop.source ?? null,
      checks: shop.checks.flatMap((check) => (typeof check.price === "number" ? [{ day: check.checked_on, price: check.price }] : [])),
    }));
  if (series.length === 0) return null;

  const all = series.flatMap((shop) => shop.checks);
  const dates = all.map((check) => check.day).sort();
  const [from, to] = [dates[0], dates[dates.length - 1]];
  const lowest = Math.min(...all.map((check) => check.price));
  const highest = Math.max(...all.map((check) => check.price));
  // A price that never moved still needs some room above and below it.
  const step = niceStep(Math.max(highest - lowest, highest * 0.04), 3);
  const bottom = Math.floor(lowest / step) * step;
  const top = Math.max(Math.ceil(highest / step) * step, bottom + step);

  const x = (day: string) => ((days(day) - days(from)) / (days(to) - days(from))) * 100;
  const y = (price: number) => ((top - price) / (top - bottom)) * 100;
  const ticks = Array.from({ length: Math.round((top - bottom) / step) + 1 }, (_, i) => bottom + i * step);
  return {
    from,
    to,
    ticks: ticks.map((price) => ({ price, y: y(price) })),
    lines: series.map((shop) => ({ source: shop.source, points: shop.checks.map((check) => ({ ...check, x: x(check.day), y: y(check.price) })) })),
  };
}
