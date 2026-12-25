// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Methodology } from "@/lib/types";
import { ComponentGuide } from "./component-guide";

const row = (key: string, label: string, assessed: boolean, min?: string, comfy?: string) => ({
  key,
  label,
  unit: null,
  assessed,
  minimum_text: min ?? null,
  comfortable_text: comfy ?? null,
  reason: null,
  basis: null,
});

const needs = [
  { need: { id: "kuliah-dan-kantor", name: "Kuliah dan kantor", short_name: "Kuliah & kantor", description: "" }, criteria: [row("ram", "RAM", true, "4 GB", "8 GB"), row("gpu", "Kartu grafis", false)] },
  { need: { id: "game-berat", name: "Game berat", short_name: "Game berat", description: "" }, criteria: [row("ram", "RAM", true, "16 GB", "32 GB"), row("gpu", "Kartu grafis", true, "tingkat 3", "tingkat 4")] },
] as unknown as Methodology["needs"];

describe("ComponentGuide", () => {
  it("shows one part at a time, with the engine's own limits for each need", () => {
    render(<ComponentGuide needs={needs} />);
    fireEvent.click(screen.getByRole("tab", { name: "RAM" }));
    const panel = screen.getByRole("tabpanel");
    expect(panel).toHaveTextContent("Meja kerja");
    expect(panel).toHaveTextContent("4 GB");
    expect(panel).toHaveTextContent("32 GB");
  });

  it("says plainly where a need does not use a part", () => {
    render(<ComponentGuide needs={needs} />);
    fireEvent.click(screen.getByRole("tab", { name: "Kartu grafis" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("tidak dinilai");
  });

  it("moves between parts with the arrow keys", () => {
    render(<ComponentGuide needs={needs} />);
    fireEvent.keyDown(screen.getByRole("tab", { name: "Prosesor" }), { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "RAM" })).toHaveAttribute("aria-selected", "true");
  });

  it("says battery and weight are judged apart from the needs", () => {
    render(<ComponentGuide needs={needs} />);
    fireEvent.click(screen.getByRole("tab", { name: "Baterai & bobot" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("dinilai terpisah dari kebutuhan");
  });
});
