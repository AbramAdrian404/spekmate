// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { Methodology } from "@/lib/types";
import { AssessmentFlow } from "./assessment-flow";
import { LimitBar } from "./limit-bar";
import { NeedLimits } from "./need-limits";
import { StatusRadar } from "./status-radar";

const needs = [
  {
    need: { id: "pemrograman", name: "Coding", short_name: "Coding", description: "Menulis kode." },
    criteria: [
      { key: "ram", label: "RAM", unit: "GB", assessed: true, minimum_text: "8 GB", comfortable_text: "16 GB", reason: "Docker butuh lega.", basis: "Penilaian awal" },
      { key: "gpu", label: "GPU", unit: "tingkat", assessed: false, minimum_text: null, comfortable_text: null, reason: null, basis: null },
    ],
  },
  {
    need: { id: "game-berat", name: "Game berat", short_name: "Game berat", description: "Game modern." },
    criteria: [{ key: "gpu", label: "GPU", unit: "tingkat", assessed: true, minimum_text: "level 3", comfortable_text: "level 4", reason: null, basis: null }],
  },
] as unknown as Methodology["needs"];

describe("LimitBar", () => {
  it("says the three zones and both real limits in words", () => {
    render(<LimitBar label="RAM" minimum="8 GB" comfortable="16 GB" />);
    expect(screen.getByRole("img", { name: "RAM: kurang di bawah 8 GB, pas-pasan mulai 8 GB, aman mulai 16 GB" })).toBeInTheDocument();
  });
});

describe("NeedLimits", () => {
  it("shows one need at a time as tabs, with only the criteria that need uses", async () => {
    const user = userEvent.setup();
    render(<NeedLimits needs={needs} />);
    expect(screen.getByRole("tab", { name: "Coding" })).toHaveAttribute("aria-selected", "true");
    const panel = screen.getByRole("tabpanel");
    expect(within(panel).getByRole("heading", { name: "RAM" })).toBeInTheDocument();
    expect(within(panel).queryByRole("heading", { name: "GPU" })).toBeNull();
    expect(within(panel).getByText(/Nggak ngaruh buat kebutuhan ini: gpu/i)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Game berat" }));
    expect(screen.getByRole("tab", { name: "Game berat" })).toHaveAttribute("aria-selected", "true");
    expect(within(screen.getByRole("tabpanel")).getByRole("heading", { name: "GPU" })).toBeInTheDocument();
  });

  it("moves between tabs with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<NeedLimits needs={needs} />);
    screen.getByRole("tab", { name: "Coding" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Game berat" })).toHaveAttribute("aria-selected", "true");
  });

  it("keeps the longer reasoning and its source in a fold", () => {
    render(<NeedLimits needs={needs} />);
    expect(screen.getByText("Alasan dan dasar").closest("details")).not.toHaveAttribute("open");
    expect(screen.getByText("Docker butuh lega.")).toBeInTheDocument();
  });
});

describe("AssessmentFlow", () => {
  it("draws five steps and takes its counts from the rules", () => {
    render(<AssessmentFlow criteria={6} statuses={5} verdicts={5} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    expect(screen.getByText("6 hal dicocokin sama batas minimal dan aman")).toBeInTheDocument();
  });
});

describe("StatusRadar", () => {
  const labels = ["Prosesor", "RAM", "Storage"];

  it("needs at least three criteria to be a shape", () => {
    const { container } = render(<StatusRadar labels={["A", "B"]} series={[{ name: "x", values: [3, 3], color: "red" }]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("repeats every value in a table for screen readers", () => {
    render(
      <StatusRadar
        labels={labels}
        series={[
          { name: "Laptop A", values: [3, 2, 1], color: "blue" },
          { name: "Laptop B", values: [2, 3, 0], color: "orange", dashed: true },
        ]}
      />,
    );
    const table = screen.getByRole("table", { hidden: true });
    expect(within(table).getByRole("row", { name: /RAM pas-pasan aman/i, hidden: true })).toBeInTheDocument();
    expect(within(table).getByRole("row", { name: /Storage kurang belum ada data/, hidden: true })).toBeInTheDocument();
  });
});
