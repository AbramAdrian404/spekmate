// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { PriceEstimate as Estimate } from "@/lib/types";
import { PriceEstimate } from "./price-estimate";

const ESTIMATE: Estimate = {
  variant_id: "contoh",
  condition: "baru",
  low: 8_100_000,
  high: 17_300_000,
  reference: 8_575_750,
  position: "di_dalam",
  configurations: 55,
  average_miss_percent: 22,
  coverage: 0.818,
  trained_on: "2026-12-25",
};

describe("PriceEstimate", () => {
  it("shows a range, never a single number, and where the price lies", () => {
    const { container } = render(<PriceEstimate estimate={ESTIMATE} />);
    expect(screen.getByText("Rp8,1–17,3 jt")).toBeInTheDocument();
    expect(container).toHaveTextContent("Harga acuan yang ini, Rp8,6 jt, masih di dalam perkiraan.");
  });

  it("says how wrong it can be and that recommendations ignore it", () => {
    const { container } = render(<PriceEstimate estimate={ESTIMATE} />);
    expect(container).toHaveTextContent("meleset rata-rata 22%, dan sekitar 2 dari 10 laptop harganya di luar rentang");
    expect(container).toHaveTextContent("tidak memengaruhi rekomendasi");
  });

  it("does not call a high price unfair or a low one a bargain", () => {
    const { container, rerender } = render(<PriceEstimate estimate={{ ...ESTIMATE, position: "di_atas" }} />);
    expect(container).toHaveTextContent("merek, layar, atau bodinya");
    rerender(<PriceEstimate estimate={{ ...ESTIMATE, position: "di_bawah" }} />);
    expect(container).toHaveTextContent("Cek dulu stok dan garansinya");
  });
});
