import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { needVisual } from "@/lib/need-visuals";
import type { NeedInfo } from "@/lib/types";

/**
 * One row per use of a laptop, with a bar for how many models in the database suit it (a real count, from the same
 * verdicts as the catalog). Rows on a shared scale, so the uses can be compared at a glance: heavy games stand out as
 * the short bar. Each row opens the catalog already filtered to it.
 */
export function NeedTiles({ needs, coverage }: { needs: NeedInfo[]; coverage: { needId: string; count: number; total: number }[] }) {
  return (
    <ul className="border-t border-line-strong">
      {needs.map((need) => {
        const { Icon } = needVisual(need.id);
        const entry = coverage.find((item) => item.needId === need.id);
        const share = entry && entry.total > 0 ? (entry.count / entry.total) * 100 : 0;
        return (
          <li key={need.id} className="border-b border-line-strong">
            <Link
              href={`/laptop?kebutuhan=${encodeURIComponent(need.id)}`}
              className="group grid min-h-16 grid-cols-[1.75rem_minmax(0,1fr)_1.25rem] items-center gap-x-4 gap-y-2 py-3.5 text-ink no-underline sm:grid-cols-[1.75rem_11rem_minmax(0,1fr)_auto_1.25rem]"
            >
              <Icon className="size-7" />
              <span className="text-lg font-semibold group-hover:underline">{need.short_name}</span>
              {entry ? (
                <>
                  <span aria-hidden="true" className="order-last col-span-3 h-2.5 bg-surface-2 sm:order-none sm:col-span-1">
                    <span className="block h-full bg-accent" style={{ width: `${share}%` }} />
                  </span>
                  <span className="col-start-2 row-start-2 whitespace-nowrap text-ink-2 sm:col-start-auto sm:row-start-auto">
                    <span className="font-bold tabular text-ink">{entry.count}</span> dari {entry.total} laptop cocok
                  </span>
                </>
              ) : null}
              <ArrowRight aria-hidden="true" className="col-start-3 row-start-1 size-5 text-ink-3 group-hover:text-ink sm:col-start-5" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
