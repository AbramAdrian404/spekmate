import localFont from "next/font/local";

/** A self-hosted variable font (Latin subset), copied into the build by Next. No request to Google at build time or from visitors. */
export const familjen = localFont({
  src: "../../node_modules/@fontsource-variable/familjen-grotesk/files/familjen-grotesk-latin-wght-normal.woff2",
  variable: "--font-familjen",
  weight: "400 700",
  display: "swap",
});
