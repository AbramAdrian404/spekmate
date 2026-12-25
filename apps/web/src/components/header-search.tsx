"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SearchEntry } from "@/lib/laptop-search";
import { LaptopSearch } from "./laptop-search";

/**
 * Search in the header, on every page except the two that carry their own search field (the home page and the catalog).
 * "bar": a small field from lg, below that an icon that leads to the catalog's field.
 * "menu": the full-width field inside the phone menu.
 */
export function HeaderSearch({ entries, className, variant = "bar" }: { entries: SearchEntry[]; className?: string; variant?: "bar" | "menu" }) {
  const pathname = usePathname();
  if (pathname === "/" || pathname === "/laptop") return null;

  if (variant === "menu") {
    return (
      <div className={className}>
        <LaptopSearch entries={entries} className="h-11 w-full pl-3 pr-1" inputClassName="text-base" />
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="hidden w-56 lg:block">
        <LaptopSearch entries={entries} className="h-10 pl-3 pr-1" inputClassName="text-sm" />
      </div>
      <Link href="/laptop#cari" aria-label="Cari laptop" className="grid size-11 place-items-center rounded-full text-ink-2 hover:bg-surface-2 lg:hidden">
        <Search aria-hidden="true" className="size-5" />
      </Link>
    </div>
  );
}
