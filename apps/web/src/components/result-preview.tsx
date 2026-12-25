import Link from "next/link";
import { formatDate, formatRupiah, formatRupiahCompact, formatRupiahRange } from "@/lib/format";
import { CONDITION_LABEL, priceFitLabel, sentenceCase } from "@/lib/labels";
import type { ConditionFilter, Recommendation } from "@/lib/types";
import { MissingPhoto } from "./missing-photo";
import { ModelPhoto } from "./model-photo";
import { VerdictBadge } from "./verdict-badge";

interface ResultPreviewProps {
  results: Recommendation[];
  needName: string;
  budget: number;
  /** The condition the sample question asked for; "semua" says nothing extra. */
  condition?: ConditionFilter;
  /** When the newest price in the database was checked. */
  checked: string | null;
}

/**
 * A real consultation, run on the real database with a fixed question, shown in the shape the visitor will get.
 * Nothing here is typed in by hand: names, prices, verdicts and upgrade facts come from the API response, and the
 * label above it says so. If the database ever has no match for the sample question, the home page leaves this out.
 */
export function ResultPreview({ results, needName, budget, condition, checked }: ResultPreviewProps) {
  const checkedText = formatDate(checked);

  return (
    <section id="contoh-hasil" aria-labelledby="contoh-judul" className="pt-12 pb-10 sm:pt-16 sm:pb-14">
      <div className="container-page">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 id="contoh-judul" className="section-title">
              Contoh hasil
            </h2>
          </div>
          <p
            className="w-fit max-w-full self-start text-sm text-ink-2 lg:max-w-sm lg:self-end"
          >
            <span>
              <span className="font-semibold text-ink">Pencarian:</span> {needName.toLowerCase()}{condition && condition !== "semua" ? `, laptop ${condition}` : null}, anggaran {formatRupiah(budget)}
              {checkedText ? `, harga dicek ${checkedText}` : null}
            </span>
          </p>
        </div>

        <ol className="card mt-7 divide-y divide-line">
          {results.map((item) => {
            const href = `/laptop/${encodeURIComponent(item.model_id)}#${encodeURIComponent(item.variant_id)}`;
            const assessed = item.criteria.filter((criterion) => criterion.status !== "tidak_dinilai");
            const headingId = `contoh-${item.rank}`;
            return (
              <li key={item.variant_id}>
                <article aria-labelledby={headingId} data-verdict={item.verdict} className="grid gap-x-6 gap-y-3 py-5 sm:grid-cols-[8.5rem_minmax(0,1fr)_auto]">
                  {item.image ? (
                    <ModelPhoto image={item.image} fallbackAlt={item.model_name} className="h-24 w-34" sizes="9rem" />
                  ) : (
                    <div className="photo-plate h-24 w-34 overflow-hidden rounded-xl">
                      <MissingPhoto name={item.model_name} />
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h3 id={headingId} className="text-lg font-bold leading-snug">
                        <Link href={href} className="text-ink no-underline hover:underline">
                          {item.model_name}
                        </Link>
                      </h3>
                      <VerdictBadge verdict={item.verdict} label={item.verdict_label} size="sm" />
                    </div>
                    <p className="mt-0.5 text-sm text-ink-2">{item.variant_title}</p>
                    <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                      {assessed.map((criterion) => (
                        <div key={criterion.key}>
                          <dt className="text-ink-3">{criterion.label}</dt>
                          <dd className="font-semibold text-ink">{criterion.value_text ? sentenceCase(criterion.value_text) : "Belum diketahui"}</dd>
                          <dd className="text-ink-2">{criterion.status_label}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-3 text-sm text-ink-2">
                      RAM: {item.upgrade.ram.label}. Penyimpanan: {item.upgrade.storage.label}.
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-sm text-ink-2">{CONDITION_LABEL[item.condition]}</p>
                    <p className="font-display text-2xl font-bold tabular text-ink">{formatRupiahCompact(item.price.reference)}</p>
                    <p className="text-sm text-ink-2 tabular">{formatRupiahRange(item.price.low, item.price.high)}</p>
                    <p className="mt-1 text-sm font-medium text-ink">{priceFitLabel(item.price_fit)}</p>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>

        <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="measure text-sm text-ink-2">
            Harga dan stok bisa berubah. Cek lagi di toko sebelum beli.
          </p>
          <a href="#mulai" className="shrink-0 font-semibold">
            Cari dengan kebutuhan lain
          </a>
        </div>
      </div>
    </section>
  );
}
