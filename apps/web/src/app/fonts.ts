import localFont from "next/font/local";

/**
 * A self-hosted variable font (Latin subset), copied into the build by Next. No request to Google at build time or from
 * visitors. Plus Jakarta Sans was drawn by an Indonesian foundry for the city of Jakarta, which suits a site written in
 * Indonesian for people shopping here. It is the only typeface: text and headings alike.
 */
export const jakarta = localFont({
  src: "../../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
  display: "swap",
});
