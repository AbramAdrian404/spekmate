/**
 * The brands whose official logo file is in public/brands, named by slug: "asus" means public/brands/asus.svg.
 *
 * The logos are not drawn or generated here. Each file is the brand's own artwork as published on Wikimedia Commons
 * (public domain as artwork; the marks stay trademarks of their owners), copied byte for byte or, for ASUS, with
 * the editor metadata removed and the outline unchanged. public/brands/README.md lists the source page of each one.
 * A brand not listed shows its name in plain type instead, so the page is complete either way.
 */
export const BRAND_LOGOS: ReadonlySet<string> = new Set<string>(["acer", "advan", "apple", "asus", "axioo", "dell", "hp", "infinix", "lenovo", "msi"]);

/**
 * Logos served from their source rather than from public/brands, for brands with no vector file:
 * - Advan: the public-domain PNG on Wikimedia Commons (2818x375 original; the 960 px rendition is plenty for a tile).
 * - Axioo: the logo file on Axioo's own site. It is the only official one published and it is small (149x34), so the
 *   tile shows it at its own size instead of stretching it.
 */
export const REMOTE_BRAND_LOGOS: Readonly<Record<string, { src: string; maxHeight?: number }>> = {
  advan: { src: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Advan_%282024%29.png/960px-Advan_%282024%29.png" },
  axioo: { src: "https://axiooworld.com/img/logo.png", maxHeight: 34 },
};

/**
 * Each brand's own identity color, taken from its logo file. Used only for the soft glow when a brand tile is pointed
 * at, so the light matches the mark. Brands without one glow in the site's accent.
 */
export const BRAND_COLORS: Readonly<Record<string, string>> = {
  acer: "#83b81a",
  advan: "#e30613",
  apple: "#8e8e93",
  asus: "#00539b",
  axioo: "#1d4ed8",
  dell: "#007db8",
  hp: "#024ad8",
  infinix: "#5f6b7a",
  lenovo: "#e60012",
  msi: "#c8102e",
};
