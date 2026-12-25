"use client";

import { cn } from "@/lib/cn";
import { MAX_COMPARE } from "@/lib/compare";
import { togglePick, usePicks } from "@/lib/compare-store";

/** "Bandingkan" with a check box, on every catalog card and laptop page. */
export function CompareToggle({ id, name, className }: { id: string; name: string; className?: string }) {
  const picks = usePicks();
  const checked = picks.some((pick) => pick.id === id);
  const full = !checked && picks.length >= MAX_COMPARE;
  return (
    <label className={cn("inline-flex min-h-9 w-fit items-center gap-2 text-sm font-medium", full ? "cursor-not-allowed text-ink-3" : "cursor-pointer text-ink-2 hover:text-ink", className)}>
      <input type="checkbox" aria-label={`Bandingkan ${name}`} checked={checked} disabled={full} onChange={() => togglePick({ id, name })} className="size-4 accent-accent" />
      {full ? `Maksimal ${MAX_COMPARE} laptop` : "Bandingkan"}
    </label>
  );
}
