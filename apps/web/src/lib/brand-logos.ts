/**
 * The brands whose official logo file is in public/brands, named by slug: "asus" means public/brands/asus.svg
 * (or .png, see PNG_BRAND_LOGOS).
 *
 * The logos are not drawn or generated here. Each file is the brand's own artwork as published on Wikimedia Commons
 * (public domain as artwork; the marks stay trademarks of their owners), copied byte for byte or, for ASUS, with
 * the editor metadata removed and the outline unchanged. public/brands/README.md lists the source page of each one.
 * A brand not listed shows its name in plain type instead, so the page is complete either way.
 */
export const BRAND_LOGOS: ReadonlySet<string> = new Set<string>(["acer", "advan", "apple", "asus", "axioo", "dell", "hp", "infinix", "lenovo", "msi"]);

/**
 * Logos kept as PNG because no official vector file is published:
 * - Advan: the public-domain file on Wikimedia Commons, 960 px wide.
 * - Axioo: the logo file from Axioo's own site. It is small (149x34), so the tile shows it at its own size instead of
 *   stretching it.
 */
export const PNG_BRAND_LOGOS: Readonly<Record<string, { maxHeight?: number }>> = {
  advan: {},
  axioo: { maxHeight: 34 },
};
