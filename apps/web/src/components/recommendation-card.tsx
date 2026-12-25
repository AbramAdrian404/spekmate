import { ArrowRight, CircleCheck } from "lucide-react";
import { StoreIcon as Store } from "./icons/spek-icons";
import Link from "next/link";
import { formatDate, formatRupiahCompact, formatRupiahRange } from "@/lib/format";
import { CONDITION_LABEL, priceFitLabel } from "@/lib/labels";
import type { Recommendation } from "@/lib/types";
import { MissingPhoto } from "./missing-photo";
import { ModelPhoto } from "./model-photo";
import { CriteriaGlance } from "./criteria-glance";
import { UpgradeFacts } from "./upgrade-facts";
import { VerdictBadge } from "./verdict-badge";
import { WarningList } from "./warning-list";

export function RecommendationCard({ item }: { item: Recommendation }) {
  const { price } = item;
  const checked = formatDate(price.last_checked);
  const href = `/laptop/${encodeURIComponent(item.model_id)}#${encodeURIComponent(item.variant_id)}`;
  const headingId = `hasil-${item.rank}`;

  return (
    <li>
      <article
        aria-labelledby={headingId}
        data-verdict={item.verdict}
        className="card grid gap-6 py-7 lg:grid-cols-[minmax(0,1fr)_16rem]"
      >
        <div className="min-w-0 space-y-4">
          {item.image ? (
            <ModelPhoto image={item.image} fallbackAlt={item.model_name} className="h-36 w-52 max-w-full" sizes="13rem" />
          ) : (
            <div className="photo-plate h-36 w-52 max-w-full overflow-hidden rounded-xl">
              <MissingPhoto name={item.model_name} />
            </div>
          )}
          <header>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span aria-hidden="true" className="text-xl font-bold tabular">
                {item.rank}
              </span>
              <h3 id={headingId} className="text-xl font-bold">
                <Link href={href} className="text-ink no-underline hover:underline">
                  {item.model_name}
                </Link>
              </h3>
              <span className="tag">{CONDITION_LABEL[item.condition]}</span>
            </div>
            <p className="mt-1.5 text-[0.95rem] text-ink-2">{item.variant_title}</p>
          </header>

          <div className="space-y-2">
            <VerdictBadge verdict={item.verdict} label={item.verdict_label} />
            <p className="measure text-ink-2">{item.reason}</p>
            {item.need_fit.length > 1 ? (
              <ul aria-label="Kecocokan per kebutuhan yang dipilih" className="flex flex-wrap gap-1.5 pt-0.5">
                {item.need_fit.map((fit) => (
                  <li key={fit.need_id}>
                    <VerdictBadge verdict={fit.verdict} label={`${fit.short_name}: ${fit.verdict_label}`} size="sm" />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <CriteriaGlance criteria={item.criteria} />

          <UpgradeFacts upgrade={item.upgrade} />

          <section aria-label="Alasan urutan" className="space-y-1.5">
            <p className="text-sm font-semibold text-ink">Alasannya</p>
            <ul className="list-disc space-y-1 pl-5">
              {item.why.map((line) => (
                <li key={line} className="text-ink-2">
                  {line}
                </li>
              ))}
            </ul>
          </section>

          <WarningList warnings={item.warnings} />
        </div>

        <aside aria-label="Harga dan perbandingan" className="flex flex-col gap-4">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-ink-2">
            <input type="checkbox" data-compare="true" value={item.variant_id} className="size-4 rounded border-line-strong accent-accent" />
            Bandingkan laptop ini
          </label>
          <div>
            <p className="text-sm font-semibold text-ink-2">Harga acuan</p>
            <p className="font-display text-3xl font-semibold tabular text-ink">{formatRupiahCompact(price.reference)}</p>
            <p className="mt-0.5 text-sm text-ink-2">
              Kisaran <span className="tabular">{formatRupiahRange(price.low, price.high)}</span>
            </p>
            <p className="mt-3">
              {item.price_fit === "dalam_anggaran" ? (
                <span className="badge badge-sm" data-tone="cocok">
                  <CircleCheck aria-hidden="true" className="size-3.5" />
                  {priceFitLabel(item.price_fit)}
                </span>
              ) : (
                <span className="badge badge-sm" data-tone="bisa">
                  <Store aria-hidden="true" className="size-3.5" />
                  {priceFitLabel(item.price_fit)}
                </span>
              )}
            </p>
            <p className="mt-3 text-xs leading-snug text-ink-3">
              {price.observations} catatan harga{checked ? <>, dicek {checked}</> : null}.
            </p>
          </div>
          <Link href={href} className="btn btn-secondary w-full">
            Lihat detail
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </aside>
      </article>
    </li>
  );
}
