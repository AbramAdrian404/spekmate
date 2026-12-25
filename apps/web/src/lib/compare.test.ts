import { describe, expect, it } from "vitest";
import { PORTABILITY } from "@/test/fixtures";
import { type CompareColumn, betterOf, compareGroups, compareHref, parseCompare } from "./compare";

describe("parseCompare and compareHref", () => {
  it("round-trips ids, drops repeats and stops at three", () => {
    expect(parseCompare("a,b,a")).toEqual(["a", "b"]);
    expect(parseCompare(["a", "b,c,d"])).toEqual(["a", "b", "c"]);
    expect(parseCompare(undefined)).toEqual([]);
    expect(compareHref(["a", "b"])).toBe("/bandingkan?laptop=a,b");
    expect(compareHref([])).toBe("/bandingkan");
  });
});

describe("betterOf", () => {
  it("marks the best value only when all are known and differ", () => {
    expect(betterOf([1.4, 1.2], "low")).toEqual([false, true]);
    expect(betterOf([16, 8, 16], "high")).toEqual([true, false, true]);
    expect(betterOf([8, 8], "high")).toEqual([false, false]);
    expect(betterOf([8, null], "high")).toEqual([false, false]);
    expect(betterOf([8], "high")).toEqual([false]);
  });
});

describe("compareGroups", () => {
  const column = (gb: number, price: { condition: "baru" | "bekas"; reference: number }[]) =>
    ({
      model: { year: 2025 },
      variant: {
        assessments: [{ need_id: "kuliah", need_name: "Kuliah", verdict: "cocok", verdict_label: "Cocok" }],
        portability: PORTABILITY,
        price_summaries: price,
        specs: { cpu: { name: "Intel Core i5", tier: 3 }, gpu: null, ram: { gb, layout_label: "Belum diketahui" }, storage: { gb: 512, replaceable_label: "Bisa diganti" }, display: {}, weight_kg: 1.4, battery_wh: 50, os: "Windows 11" },
      },
    }) as unknown as CompareColumn;

  it("shows used prices only when there are any, and never ranks a missing one", () => {
    const [prices] = compareGroups([column(16, [{ condition: "baru", reference: 8_000_000 }]), column(8, [{ condition: "bekas", reference: 3_000_000 }])]);
    expect(prices.rows.map((row) => row.label)).toEqual(["Harga baru", "Harga bekas"]);
    expect(prices.rows.flatMap((row) => row.better)).toEqual([false, false, false, false]);
    expect(prices.rows[0].cells[1]).toEqual({ text: null, detail: "Belum ada catatan harga" });
  });

  it("marks the larger RAM and leaves unknown graphics unknown", () => {
    const speed = compareGroups([column(16, []), column(8, [])]).find((group) => group.title === "Performa")!;
    expect(speed.rows.find((row) => row.label === "RAM")?.better).toEqual([true, false]);
    expect(speed.rows.find((row) => row.label === "Kartu grafis")?.cells[0].text).toBeNull();
  });
});
