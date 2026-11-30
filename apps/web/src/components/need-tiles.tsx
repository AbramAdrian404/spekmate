import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { needVisual } from "@/lib/need-visuals";
import type { NeedInfo } from "@/lib/types";

const RING = 2 * Math.PI * 26;

/**
 * One tile per use of a laptop, each in that use's own color. The ring shows how many models in the database suit it
 * (a real count, from the same verdicts as the catalog); the tile opens the catalog already filtered to it.
 */
export function NeedTiles({ needs, coverage }: { needs: NeedInfo[]; coverage: { needId: string; count: number; total: number }[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {needs.map((need, index) => {
        const { Icon, tone } = needVisual(need.id);
        const entry = coverage.find((item) => item.needId === need.id);
        const share = entry && entry.total > 0 ? entry.count / entry.total : 0;
        return (
          <li key={need.id} className={`tone-${tone} reveal`} style={{ "--reveal-delay": `${index * 70}ms` } as CSSProperties}>
            <Link href={`/laptop?kebutuhan=${encodeURIComponent(need.id)}`} className="need-tile group flex h-full flex-col gap-6 rounded-[1.75rem] p-6 text-ink no-underline">
              <span className="flex items-start justify-between">
                <span className="tone-chip grid size-16 place-items-center rounded-[1.15rem] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                  <Icon className="size-9" />
                </span>
                {entry ? (
                  <span className="relative grid size-16 place-items-center" aria-hidden="true">
                    <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90">
                      <circle cx="32" cy="32" r="26" fill="none" stroke="var(--surface-2)" strokeWidth="6" />
                      <circle
                        cx="32"
                        cy="32"
                        r="26"
                        fill="none"
                        stroke="var(--tone)"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={`${share * RING} ${RING}`}
                        className="need-ring"
                      />
                    </svg>
                    <span className="font-display text-lg font-semibold tabular text-ink">{entry.count}</span>
                  </span>
                ) : null}
              </span>
              <span className="flex-1">
                <span className="block text-lg font-semibold leading-snug">{need.short_name}</span>
                {entry ? (
                  <span className="mt-1 block text-sm text-ink-2">
                    {entry.count} dari {entry.total} laptop cocok
                  </span>
                ) : null}
              </span>
              <span className="need-tile-cta flex items-center gap-1.5 text-sm font-semibold">
                Lihat laptopnya
                <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
