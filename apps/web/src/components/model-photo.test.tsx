// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ModelPhoto } from "./model-photo";

describe("ModelPhoto", () => {
  it("renders nothing without a photo, instead of a grey stand-in", () => {
    const { container } = render(<ModelPhoto image={null} fallbackAlt="ASUS" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the photo whole, with the admin's alt text when there is one", () => {
    render(<ModelPhoto image={{ url: "/api/media/a.webp", alt: "Tampak depan", is_primary: true }} fallbackAlt="ASUS Vivobook" />);
    const img = screen.getByRole("img", { name: "Tampak depan" });
    expect(img).toHaveAttribute("src", "/api/media/a.webp");
    expect(img.className).toContain("object-contain");
    expect(img).toHaveAttribute("loading", "lazy");
  });

  it("sends a maker's photo through the optimiser, still whole", () => {
    render(<ModelPhoto image={{ url: "https://dlcdnwebimgs.asus.com/gain/abc/w800/fwebp", alt: "ASUS", is_primary: true }} fallbackAlt="ASUS" />);
    const img = screen.getByRole("img", { name: "ASUS" });
    expect(img.getAttribute("src")).toContain("/_next/image?url=");
    expect(img.className).toContain("object-contain");
  });

  it("falls back to the model name when the alt text is blank", () => {
    render(<ModelPhoto image={{ url: "/x.png", alt: "  ", is_primary: false }} fallbackAlt="ASUS Vivobook" />);
    expect(screen.getByRole("img", { name: "ASUS Vivobook" })).toBeInTheDocument();
  });

  it("swaps a photo that fails to load for the brand logo, so no broken image or alt text shows", () => {
    const { container } = render(<ModelPhoto image={{ url: "/api/media/x.webp", alt: "Foto", is_primary: true }} fallbackAlt="x" />);
    fireEvent.error(screen.getByRole("img", { name: "Foto" }));
    expect(screen.queryByRole("img", { name: "Foto" })).toBeNull();
    expect(container.querySelector("[data-missing-photo]")).not.toBeNull();
  });
});
