"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useSyncExternalStore } from "react";
import type { SearchEntry } from "@/lib/laptop-search";
import { LaptopSearch } from "./laptop-search";

const noop = () => () => {};

/**
 * Search in the header.
 * "bar": a field from xl on every page, reachable with Ctrl K. Below xl an icon that leads to the catalog's field, except
 * on the home page and the catalog, which already show a field of their own.
 * "menu": the full-width field inside the phone menu, with the same exception.
 */
export function HeaderSearch({ entries, className, variant = "bar" }: { entries: SearchEntry[]; className?: string; variant?: "bar" | "menu" }) {
  const pathname = usePathname();
  const ownSearch = pathname === "/" || pathname === "/laptop";
  const inputId = useId();
  const mac = useSyncExternalStore(noop, () => /Mac/.test(navigator.userAgent), () => false);

  useEffect(() => {
    if (variant !== "bar") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
      const input = document.getElementById(inputId);
      if (!input || input.getClientRects().length === 0) return; // the field is not on screen on small screens
      event.preventDefault();
      input.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [inputId, variant]);

  if (variant === "menu") {
    if (ownSearch) return null;
    return (
      <div className={className}>
        <LaptopSearch entries={entries} className="h-11 w-full pl-3 pr-1" inputClassName="text-base" />
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="hidden xl:block">
        <LaptopSearch entries={entries} inputId={inputId} hint={mac ? "⌘ K" : "Ctrl K"} className="h-11 pl-4 pr-1.5" inputClassName="text-[0.95rem]" />
      </div>
      {ownSearch ? null : (
        <Link href="/laptop#cari" aria-label="Search laptop" className="grid size-11 place-items-center rounded-full text-ink-2 hover:bg-surface-2 xl:hidden">
          <Search aria-hidden="true" className="size-5" />
        </Link>
      )}
    </div>
  );
}
