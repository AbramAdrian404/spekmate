import Link from "next/link";
import type { BrandEntry } from "@/lib/brands";
import { BrandLogo } from "./brand-logo";

/** Tall marks (Apple, HP, Dell) sit in a square; wordmarks get a wide, short box, so every logo reads at a similar size. */
const SQUARE_MARKS = new Set(["apple", "hp", "dell"]);

/** Every brand in the database. Each leads to the catalog filtered to that brand. */
export function BrandGrid({ brands }: { brands: BrandEntry[] }) {
  return (
    <ul className="mt-8 grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
      {brands.map((brand) => (
        <li key={brand.slug}>
          <Link href={`/laptop?merek=${encodeURIComponent(brand.name)}`} className="group block text-ink-3 no-underline hover:text-ink">
            <span className={`flex items-center justify-start ${SQUARE_MARKS.has(brand.slug) ? "h-12 w-12" : "h-12 w-full max-w-[8rem]"}`}>
              <BrandLogo name={brand.name} className="object-left" />
            </span>
            <span className="mt-3 block text-sm group-hover:underline">{brand.models} model</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
