// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NEEDS, recommendation } from "@/test/fixtures";
import { HeroCarousel } from "./hero-carousel";

const N = [...NEEDS, { id: "game-berat", name: "Game berat", short_name: "Game berat", description: "" }];

const slides = [
  { need: N[0], item: recommendation({ model_id: "a", model_name: "Laptop A" }) },
  { need: N[1], item: recommendation({ model_id: "b", model_name: "Laptop B" }) },
  { need: N[2], item: recommendation({ model_id: "c", model_name: "Laptop C" }) },
];

const caption = () => screen.getByText((_, el) => el?.getAttribute("aria-live") === "polite");

describe("HeroCarousel", () => {
  it("moves with the arrows and wraps round at either end", () => {
    render(<HeroCarousel slides={slides} />);
    expect(caption()).toHaveTextContent("Laptop A");
    fireEvent.click(screen.getByRole("button", { name: "Laptop berikutnya" }));
    expect(caption()).toHaveTextContent("Laptop B");
    fireEvent.click(screen.getByRole("button", { name: "Laptop sebelumnya" }));
    fireEvent.click(screen.getByRole("button", { name: "Laptop sebelumnya" }));
    expect(caption()).toHaveTextContent("Laptop C");
  });

  it("jumps to a need from its button, and links to that laptop's page", () => {
    render(<HeroCarousel slides={slides} />);
    fireEvent.click(screen.getByRole("button", { name: N[1].short_name }));
    expect(screen.getByRole("button", { name: N[1].short_name })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("link", { name: "Lihat detailnya" })).toHaveAttribute("href", "/laptop/b");
  });

  it("moves on a swipe and with the keyboard arrows", () => {
    const { container } = render(<HeroCarousel slides={slides} />);
    const stage = container.querySelector(".touch-pan-y")!;
    fireEvent.pointerDown(stage, { clientX: 300 });
    fireEvent.pointerUp(stage, { clientX: 100 });
    expect(caption()).toHaveTextContent("Laptop B");
    fireEvent.keyDown(screen.getByRole("region", { name: /Contoh laptop/ }), { key: "ArrowLeft" });
    expect(caption()).toHaveTextContent("Laptop A");
  });

  it("with no slides, shows the plain stage and no controls", () => {
    render(<HeroCarousel slides={[]} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
