import type { IconComponent } from "@/lib/need-visuals";
import type { CSSProperties } from "react";

const TONES = ["blue", "violet", "amber", "mint"];

/** Big numbers with an icon each. The values are counts from the database, passed in; nothing is typed here. */
export function StatTiles({ stats }: { stats: { label: string; value: number; Icon: IconComponent }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {/* Each tile in its own tone, so four plain numbers read as four different things. */}
      {stats.map(({ label, value, Icon }, index) => (
        <div key={label} className={`tone-${TONES[index % TONES.length]} reveal stat-tile flex flex-col-reverse gap-1 rounded-3xl p-5`} style={{ "--reveal-delay": `${index * 80}ms` } as CSSProperties}>
          <dt className="text-sm text-ink-2">{label}</dt>
          <dd className="flex items-center gap-3">
            <span className="tone-chip grid size-12 place-items-center rounded-2xl">
              <Icon aria-hidden="true" className="size-7" />
            </span>
            <span className="font-display text-4xl font-semibold tabular text-ink" style={{ letterSpacing: "-0.02em" }}>
              {value}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
