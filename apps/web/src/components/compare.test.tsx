// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { setPicks } from "@/lib/compare-store";
import { CompareToggle } from "./compare-toggle";
import { CompareTray } from "./compare-tray";

const pathname = vi.hoisted(() => ({ value: "/laptop" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.value }));

const page = (
  <>
    {["a", "b", "c", "d"].map((id) => (
      <CompareToggle key={id} id={id} name={`Laptop ${id.toUpperCase()}`} />
    ))}
    <CompareTray />
  </>
);

describe("picking laptops to compare", () => {
  beforeEach(() => {
    pathname.value = "/laptop";
    act(() => setPicks([]));
  });

  it("shows nothing at first, asks for a second laptop, then links to the comparison", () => {
    render(page);
    expect(screen.queryByRole("region")).toBeNull();
    fireEvent.click(screen.getByRole("checkbox", { name: "Bandingkan Laptop A" }));
    expect(screen.getByText("Pilih satu lagi.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "Bandingkan Laptop B" }));
    expect(screen.getByRole("link", { name: "Bandingkan 2 laptop" })).toHaveAttribute("href", "/bandingkan?laptop=a,b");
  });

  it("stops at three and frees a place when one is removed", () => {
    render(page);
    for (const name of ["A", "B", "C"]) fireEvent.click(screen.getByRole("checkbox", { name: `Bandingkan Laptop ${name}` }));
    expect(screen.getByRole("checkbox", { name: "Bandingkan Laptop D" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Hapus Laptop B" }));
    expect(screen.getByRole("checkbox", { name: "Bandingkan Laptop D" })).toBeEnabled();
    expect(screen.getByRole("checkbox", { name: "Bandingkan Laptop B" })).not.toBeChecked();
  });

  it("stays out of the comparison page itself", () => {
    pathname.value = "/bandingkan";
    act(() => setPicks([{ id: "a", name: "Laptop A" }]));
    render(page);
    expect(screen.queryByRole("region")).toBeNull();
  });
});
