// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { setSaved } from "@/lib/saved-store";
import { modelSummary } from "@/test/fixtures";
import { SaveButton } from "./save-button";
import { SavedLink } from "./saved-link";
import { SavedList } from "./saved-list";

vi.mock("next/navigation", () => ({ usePathname: () => "/laptop" }));

const KEY = "spekmate-tersimpan";
const models = ["a", "b", "c"].map((id) => modelSummary({ id, name: `Laptop ${id.toUpperCase()}` }));
const names = () => screen.queryAllByRole("heading").map((heading) => heading.textContent);
const fromAnotherTab = (value: string | null) =>
  act(() => {
    if (value === null) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, value);
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });

describe("saving laptops", () => {
  beforeEach(() => act(() => setSaved([])));

  it("saves and removes with the same button, counts in the header, and keeps it in localStorage", () => {
    render(
      <>
        <SaveButton id="a" name="Laptop A" />
        <SaveButton id="b" name="Laptop B" />
        <SavedLink known={models} />
      </>,
    );
    const button = screen.getByRole("button", { name: "Simpan Laptop A" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(button);
    fireEvent.click(screen.getByRole("button", { name: "Simpan Laptop B" }));
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("link", { name: "Laptop tersimpan: 2" })).toHaveAttribute("href", "/tersimpan");
    expect(JSON.parse(window.localStorage.getItem(KEY)!)).toEqual(["b", "a"]);
    fireEvent.click(button);
    expect(screen.getByRole("link", { name: "Laptop tersimpan: 1" })).toBeInTheDocument();
  });

  it("lists the last saved laptop first, and drops one as soon as it is removed", () => {
    act(() => setSaved(["c", "a"]));
    render(<SavedList models={models} />);
    expect(names()).toEqual(["Laptop C", "Laptop A"]);
    fireEvent.click(screen.getByRole("button", { name: "Simpan Laptop C" }));
    expect(names()).toEqual(["Laptop A"]);
  });

  it("explains how to save when the list is empty", () => {
    render(<SavedList models={models} />);
    expect(screen.getByText(/Belum ada laptop yang disimpan/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Lihat daftar laptop" })).toHaveAttribute("href", "/laptop");
  });

  it("says so when a saved laptop has left our list, and does not count it in the header", () => {
    act(() => setSaved(["a", "sudah-dihapus"]));
    render(
      <>
        <SavedLink known={models} />
        <SavedList models={models} />
      </>,
    );
    expect(screen.getByRole("link", { name: "Laptop tersimpan: 1" })).toBeInTheDocument();
    expect(screen.getByText(/1 laptop yang kamu simpan sudah tidak ada/)).toBeInTheDocument();
  });

  it("follows changes made in another tab, and ignores stored data it cannot use", () => {
    render(<SavedLink known={models} />);
    fromAnotherTab('["a","b","b",5,""]');
    expect(screen.getByRole("link", { name: "Laptop tersimpan: 2" })).toBeInTheDocument();
    fromAnotherTab("bukan json");
    expect(screen.getByRole("link", { name: "Laptop tersimpan: 0" })).toBeInTheDocument();
    fromAnotherTab('{"a":1}');
    expect(screen.getByRole("link", { name: "Laptop tersimpan: 0" })).toBeInTheDocument();
  });

  it("still works for this visit when the browser refuses to store anything", () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("penuh");
    });
    render(<SavedLink known={models} />);
    act(() => setSaved(["a"]));
    expect(screen.getByRole("link", { name: "Laptop tersimpan: 1" })).toBeInTheDocument();
    setItem.mockRestore();
  });

  it("does not claim the list is empty before the browser has been asked", () => {
    expect(renderToString(<SavedList models={models} />)).not.toContain("Belum ada");
  });
});
