import Link from "next/link";
import { formatRupiahCompact, specLine } from "@/lib/format";
import { formatPercent } from "@/lib/market";
import type { MarketCondition } from "@/lib/types";

type Spread = NonNullable<MarketCondition["shop_spread"]>;

/** Cheapest and dearest shop for the same configuration, on one shared scale that starts at zero. */
export function ShopSpread({ spread }: { spread: Spread }) {
  const top = Math.max(...spread.examples.map((example) => example.high));
  return (
    <ul className="divide-y divide-line">
      {spread.examples.map(({ laptop, low, high, percent }) => (
        <li key={laptop.variant_id} className="grid gap-x-6 gap-y-2 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-center">
          <div className="min-w-0">
            <Link href={`/laptop/${encodeURIComponent(laptop.model_id)}#${laptop.variant_id}`} className="font-semibold">
              {laptop.name}
            </Link>
            <p className="text-sm text-ink-3">{specLine(laptop.title)}</p>
          </div>
          <div>
            <p className="flex flex-wrap justify-between gap-x-3 text-sm">
              <span className="tabular text-ink">
                {formatRupiahCompact(low)} sampai {formatRupiahCompact(high)}
              </span>
              <span className="text-ink-2">beda {formatPercent(percent)}</span>
            </p>
            <div aria-hidden="true" className="relative mt-2 h-2 rounded-full bg-surface-2">
              <span className="absolute inset-y-0 rounded-full bg-accent" style={{ left: `${(low / top) * 100}%`, right: `${100 - (high / top) * 100}%` }} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
