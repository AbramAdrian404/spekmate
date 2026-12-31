// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HeaderSearch } from "./header-search";
import type { SearchEntry } from "@/lib/laptop-search";
import { HeroSearch } from "./hero-search";

const pathname = vi.hoisted(() => ({ value: "/" }));
const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ usePathname: () => pathname.value, useRouter: () => ({ push }) }));

const entry = (id: string, name: string, detail: string, price: number | null): SearchEntry => ({ id, name, detail, price, text: `${name} ${detail}`.toLowerCase() });
const entries = [
  entry("lenovo-thinkpad-t480", "Lenovo ThinkPad T480", "Intel Core i5-8350U", 3_150_000),
  entry("lenovo-thinkpad-e14", "Lenovo ThinkPad E14", "Intel Core 3 100U", null),
  entry("asus-vivobook-14", "ASUS Vivobook 14", "AMD Ryzen 5 7430U", 7_700_000),
];

describe("HeroSearch", () => {
  it("is a GET search form that opens the catalog with the words typed", () => {
    render(<HeroSearch entries={entries} />);
    const form = screen.getByRole("search");
    expect(form).toHaveAttribute("action", "/laptop");
    const input = screen.getByLabelText("Search laptop");
    expect(input).toHaveAttribute("name", "q");
    expect(input).toHaveAttribute("maxlength", "80");
    expect(screen.getByRole("button", { name: "Cari" })).toHaveAttribute("type", "submit");
  });

  it("lists matching laptops while typing and opens the one that is clicked", () => {
    render(<HeroSearch entries={entries} />);
    const input = screen.getByRole("combobox", { name: "Search laptop" });
    expect(input).toHaveAttribute("aria-expanded", "false");
    fireEvent.change(input, { target: { value: "thinkpad" } });
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Lenovo ThinkPad E14Intel Core 3 100U",
      "Lenovo ThinkPad T480Intel Core i5-8350Umulai Rp3,2 jt",
    ]);
    fireEvent.click(screen.getByRole("option", { name: /T480/ }));
    expect(push).toHaveBeenCalledWith("/laptop/lenovo-thinkpad-t480");
  });

  it("finds a laptop by its processor, with the keyboard alone", () => {
    push.mockClear();
    render(<HeroSearch entries={entries} />);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "ryzen 5" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(push).toHaveBeenCalledWith("/laptop/asus-vivobook-14");
  });

  it("says so when nothing matches, and Escape closes the list", () => {
    render(<HeroSearch entries={entries} />);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "toshiba" } });
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByRole("status")).toHaveTextContent("Nggak ketemu laptop");
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveAttribute("aria-expanded", "false");
  });
});

describe("HeaderSearch", () => {
  beforeEach(() => {
    pathname.value = "/";
  });

  it.each(["/", "/laptop"])("keeps the field in the bar on %s, without the phone icon and menu field, because the page has its own", (path) => {
    pathname.value = path;
    render(<HeaderSearch entries={entries} />);
    expect(screen.getByRole("search")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Search laptop" })).toBeNull();
    const { container } = render(<HeaderSearch entries={entries} variant="menu" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("is reached with Ctrl K, and only while the field is on screen", () => {
    render(<HeaderSearch entries={entries} />);
    const input = screen.getByRole("combobox");
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(input).not.toHaveFocus(); // jsdom lays nothing out, the same as a hidden field
    input.getClientRects = () => [{}] as unknown as DOMRectList;
    fireEvent.keyDown(document, { key: "k" });
    expect(input).not.toHaveFocus();
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(input).toHaveFocus();
  });

  it("searches the catalog from any other page", () => {
    pathname.value = "/konsultasi";
    render(<HeaderSearch entries={entries} />);
    expect(screen.getByRole("search")).toHaveAttribute("action", "/laptop");
    expect(screen.getByLabelText("Search laptop", { selector: "input" })).toHaveAttribute("name", "q");
  });

  it("gives phones an icon link to the catalog's search field", () => {
    pathname.value = "/cara-menilai";
    render(<HeaderSearch entries={entries} />);
    expect(screen.getByRole("link", { name: "Search laptop" })).toHaveAttribute("href", "/laptop#cari");
  });
});
