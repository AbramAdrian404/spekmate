import Link from "next/link";
import type { BrandEntry } from "@/lib/brands";
import { BrandLogo } from "./brand-logo";

/** Tall marks (Apple, HP, Dell) sit in a square; wordmarks get a wide, short box, so every logo reads at a similar size. */
const SQUARE_MARKS = new Set(["apple", "hp", "dell"]);

/** Every brand in the database. Each leads to the catalog filtered to that brand. */
export function BrandGrid({ brands }: { brands: BrandEntry[] }) {
  return (
    <ul className="grid grid-cols-5 items-center gap-x-6 gap-y-8 sm:gap-x-12 lg:grid-cols-10 lg:gap-x-10">
      {brands.map((brand) => (
        <li key={brand.slug}>
          <Link href={`/laptop?merek=${encodeURIComponent(brand.name)}`} className="block opacity-60 grayscale hover:opacity-100">
            <span className={`mx-auto flex items-center justify-center ${SQUARE_MARKS.has(brand.slug) ? "h-9 w-9" : "h-9 w-full max-w-[6rem]"}`}>
              <BrandLogo name={brand.name} />
            </span>
            <span className="sr-only">{brand.models} model</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
