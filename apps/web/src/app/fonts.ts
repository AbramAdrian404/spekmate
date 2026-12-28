import localFont from "next/font/local";

/**
 * A self-hosted variable font (Latin subset), copied into the build by Next. No request to Google at
 * build time or from visitors. Archivo is the only typeface. Its width can change, so headings and prices are set
 * slightly narrow, the way a shop's price sheet is, and running text stays at the normal width.
 */
export const archivo = localFont({
  src: "../../node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  display: "swap",
});
