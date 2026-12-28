import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { formatDate, formatRupiah, formatRupiahCompact } from "@/lib/format";
import { CONDITION_LABEL, priceFitLabel } from "@/lib/labels";
import type { ConditionFilter, Recommendation } from "@/lib/types";
import { ModelPhoto } from "./model-photo";
import { VerdictNotes } from "./verdict-notes";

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
    <section id="contoh-hasil" aria-labelledby="contoh-judul" className="py-20 sm:py-28">
      <div className="container-page">
        <h2 id="contoh-judul" className="section-title">
          Contoh hasil
        </h2>
        <p className="section-lead">
          Tiga teratas untuk {needName.toLowerCase()}
          {condition && condition !== "semua" ? `, laptop ${condition}` : null}, anggaran {formatRupiah(budget)}
          {checkedText ? `. Harga dicek ${checkedText}` : null}.
        </p>

        <ol className="card mt-10 divide-y divide-line px-5 sm:px-8">
          {results.map((item) => {
            const href = `/laptop/${encodeURIComponent(item.model_id)}#${encodeURIComponent(item.variant_id)}`;
            const headingId = `contoh-${item.rank}`;
            return (
              <li key={item.variant_id}>
                <article aria-labelledby={headingId} className="grid grid-cols-[6.5rem_minmax(0,1fr)] grid-rows-[auto] gap-x-4 gap-y-3 py-6 sm:grid-rows-[auto_auto_1fr] lg:grid-rows-[auto_1fr] sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-x-8 sm:py-8 lg:grid-cols-[13rem_minmax(0,1fr)_11rem]">
                  {item.image ? (
                    <ModelPhoto image={item.image} fallbackAlt={item.model_name} plate={false} className="aspect-[4/3] w-full self-start sm:row-span-3 lg:row-span-2" sizes="13rem" />
                  ) : (
                    <span className="text-sm text-ink-3">Belum ada foto</span>
                  )}
                  <div className="min-w-0">
                    <h3 id={headingId} className="text-lg font-semibold leading-snug sm:text-xl">
                      <Link href={href} className="text-ink no-underline hover:underline">
                        {item.model_name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm text-ink-2">
                      <span>{CONDITION_LABEL[item.condition]}</span>, {item.variant_title.replaceAll(" · ", ", ")}
                    </p>
                  </div>
                  <div className="col-span-2 sm:col-span-1 sm:col-start-2 sm:row-start-2">
                    <VerdictNotes item={item} />
                  </div>
                  <div className="col-span-2 flex flex-wrap items-baseline gap-x-3 sm:col-span-1 sm:col-start-2 lg:col-start-3 lg:row-start-1 lg:block lg:text-right">
                    <p className="font-display text-2xl font-semibold tabular text-ink">{formatRupiahCompact(item.price.reference)}</p>
                    <p className="text-sm text-ink-2">{priceFitLabel(item.price_fit)}</p>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>

        <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="measure text-sm text-ink-2">
            Harga dan stok bisa berubah. Cek lagi di toko sebelum beli.
          </p>
          <a href="#mulai" className="btn btn-primary shrink-0">
            Cari dengan kebutuhan lain
            <ArrowRight aria-hidden="true" className="size-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
