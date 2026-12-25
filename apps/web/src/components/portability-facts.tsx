import type { Portability } from "@/lib/types";
import { StatusBadge, VerdictBadge } from "./verdict-badge";

/** Weight, battery and screen size, with how they work out for carrying the laptop every day. */
export function PortabilityFacts({ portability, title }: { portability: Portability; title?: string }) {
  return (
    <section aria-label="Untuk dibawa tiap hari" className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {title ? <p className="text-sm font-semibold text-ink">{title}</p> : null}
        <VerdictBadge verdict={portability.verdict} label={portability.label} size="sm" />
      </div>
      <dl className="grid grid-cols-3 gap-3">
        {portability.criteria.map((criterion) => (
          <div key={criterion.key}>
            <dt className="text-xs text-ink-3">{criterion.label}</dt>
            <dd className="font-semibold tabular text-ink">{criterion.value_text ?? "Belum diketahui"}</dd>
            {criterion.value_text ? (
              <dd className="mt-1">
                <StatusBadge status={criterion.status} label={criterion.status_label} size="sm" />
              </dd>
            ) : null}
          </div>
        ))}
      </dl>
    </section>
  );
}
