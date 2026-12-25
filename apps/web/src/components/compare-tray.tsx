"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { compareHref } from "@/lib/compare";
import { setPicks, togglePick, usePicks } from "@/lib/compare-store";

/** The comparison page itself, and the results page, which compares its own results in place. */
const HIDDEN_ON = ["/bandingkan", "/konsultasi"];

/** The bar at the bottom that holds the picked laptops until there are enough to compare. */
export function CompareTray() {
  const picks = usePicks();
  const pathname = usePathname();
  if (picks.length === 0 || HIDDEN_ON.includes(pathname)) return null;

  return (
    <section aria-label="Laptop yang akan dibandingkan" className="compare-tray">
      <div className="container-page flex flex-wrap items-center gap-x-5 gap-y-2 py-3">
        <ul className="flex min-w-0 basis-full flex-wrap gap-x-5 sm:flex-1 sm:basis-0">
          {picks.map((pick) => (
            <li key={pick.id} className="flex min-w-0 items-center gap-1 text-sm font-medium text-ink">
              <span className="max-w-[14rem] truncate">{pick.name}</span>
              <button type="button" onClick={() => togglePick(pick)} aria-label={`Hapus ${pick.name}`} className="grid size-8 cursor-pointer place-items-center rounded-full text-ink-3 hover:bg-surface-2 hover:text-ink">
                <X aria-hidden="true" className="size-4" />
              </button>
            </li>
          ))}
        </ul>
        {picks.length < 2 ? (
          <p className="text-sm text-ink-2">Pilih satu lagi.</p>
        ) : (
          <Link href={compareHref(picks.map((pick) => pick.id))} className="btn btn-primary">
            Bandingkan {picks.length} laptop
          </Link>
        )}
        <button type="button" onClick={() => setPicks([])} className="btn btn-quiet px-3">
          Kosongkan
        </button>
      </div>
    </section>
  );
}
