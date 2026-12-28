import localFont from "next/font/local";

/** A self-hosted variable font (Latin subset), copied into the build by Next. No request to Google at build time or from visitors. */
export const hanken = localFont({
  src: "../../node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2",
  variable: "--font-hanken",
  weight: "100 900",
  display: "swap",
});
