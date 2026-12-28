import { sentenceCase } from "@/lib/labels";
import type { Criterion } from "@/lib/types";
import { StatusBadge } from "./verdict-badge";

/**
 * The real numbers behind the verdict -- processor and graphics tier, RAM,
 * storage, screen type, refresh rate -- each with its own status badge. This is the card's
 * "kelebihan dan kekurangan" at a glance: not a separate pros/cons list written in prose, but the
 * actual assessed criteria, so a strength or a weak spot is always traceable to a real number
 * rather than a summary someone could read too much into. Criteria the current need(s) do not
 * assess are left out, same as the fuller table on the laptop's own page (see NeedMatrix).
 */
export function CriteriaGlance({ criteria }: { criteria: Criterion[] }) {
  const assessed = criteria.filter((criterion) => criterion.status !== "tidak_dinilai");
  if (assessed.length === 0) return null;

  return (
    <dl className="divide-y divide-line border-y border-line text-[0.95rem]">
      {assessed.map((criterion) => (
        <div key={criterion.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 py-2 sm:grid-cols-[9rem_minmax(0,1fr)_auto]">
          <dt className="col-span-2 text-sm text-ink-3 sm:col-span-1">{criterion.label}</dt>
          <dd className="font-medium text-ink">{criterion.value_text ? sentenceCase(criterion.value_text) : "Belum diketahui"}</dd>
          <dd>
            <StatusBadge status={criterion.status} label={criterion.status_label} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
