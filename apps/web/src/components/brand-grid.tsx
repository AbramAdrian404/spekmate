import Link from "next/link";
import type { BrandEntry } from "@/lib/brands";
import { BrandLogo } from "./brand-logo";

/** Tall marks (Apple, HP, Dell) sit in a square; wordmarks get a wide, short box, so every logo reads at a similar size. */
const SQUARE_MARKS = new Set(["apple", "hp", "dell"]);

/** One tile per brand in the database. Each leads to the catalog filtered to that brand. */
export function BrandGrid({ brands }: { brands: BrandEntry[] }) {
  return (
    <ul className="grid grid-cols-2 gap-px sm:grid-cols-3 lg:grid-cols-5">
      {brands.map((brand) => (
        <li key={brand.slug}>
          <Link
            href={`/laptop?merek=${encodeURIComponent(brand.name)}`}
            className="brand-tile flex h-full min-h-32 flex-col p-4 text-ink no-underline"
          >
            <span className="flex flex-1 items-center justify-center px-2 py-3">
              <span className={`flex items-center justify-center ${SQUARE_MARKS.has(brand.slug) ? "h-11 w-11" : "h-7 w-full max-w-[7.5rem]"}`}>
                <BrandLogo name={brand.name} />
              </span>
            </span>
            <span className="text-center text-sm text-ink-2">{brand.models} model</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
