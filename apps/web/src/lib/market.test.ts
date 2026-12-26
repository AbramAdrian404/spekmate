import { describe, expect, it } from "vitest";
import { bandLabel, budgetSentences, formatPercent, joinWords, needStarts } from "./market";
import type { PriceBand } from "./types";

const band = (low: number | null, high: number | null, counts: Record<string, number>, configurations = 10): PriceBand => ({
  low,
  high,
  configurations,
  needs: Object.entries(counts).map(([name, suitable]) => ({ need_id: name, short_name: name, suitable, with_notes: 0 })),
});

const BANDS = [
  band(null, 7_000_000, { Kuliah: 6, Desain: 0, Game: 5, Berat: 0 }),
  band(7_000_000, 10_000_000, { Kuliah: 10, Desain: 5, Game: 4, Berat: 0 }),
  band(10_000_000, null, { Kuliah: 10, Desain: 9, Game: 8, Berat: 4 }),
];

describe("market wording", () => {
  it("names a price band", () => {
    expect(BANDS.map(bandLabel)).toEqual(["Di bawah Rp7 jt", "Rp7–10 jt", "Rp10 jt ke atas"]);
  });

  it("starts a need at the band from which at least half suits, without gaps above it", () => {
    expect(needStarts(BANDS).map((need) => need.from)).toEqual([0, 7_000_000, 10_000_000, null]);
    expect(needStarts([])).toEqual([]);
  });

  it("says the same in sentences", () => {
    expect(budgetSentences(BANDS)).toEqual([
      "Untuk kuliah, yang paling murah pun kebanyakan sudah cocok.",
      "Untuk desain, mulai Rp7 jt paling tidak separuhnya cocok.",
      "Untuk game, mulai Rp10 jt paling tidak separuhnya cocok.",
      "Untuk berat, di harga berapa pun yang benar-benar cocok masih sedikit.",
    ]);
  });

  it("joins words and rounds percentages", () => {
    expect([["a"], ["a", "b"], ["a", "b", "c"]].map(joinWords)).toEqual(["a", "a dan b", "a, b, dan c"]);
    expect([formatPercent(10.8), formatPercent(-19.6)]).toEqual(["11%", "20%"]);
  });
});
