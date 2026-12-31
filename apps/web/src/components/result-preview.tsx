import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { formatDate, formatRupiah, formatRupiahCompact } from "@/lib/format";
import { CONDITION_LABEL, priceFitLabel } from "@/lib/labels";
import type { ConditionFilter, Recommendation } from "@/lib/types";
import { ModelPhoto } from "./model-photo";
import { Trophy } from "./trophy";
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

const linkTo = (item: Recommendation) => `/laptop/${encodeURIComponent(item.model_id)}#${encodeURIComponent(item.variant_id)}`;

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
          Top picks
        </h2>
        <p className="section-lead">
          Tiga teratas buat {needName.toLowerCase()}
          {condition && condition !== "semua" ? `, laptop ${condition}` : null}, budget {formatRupiah(budget)}
          {checkedText ? `. Harga per ${checkedText}` : null}.
        </p>

        <div className="podium" style={{ "--places": results.length } as CSSProperties}>
          {/* The picture half: laptops on the steps. The list below says the same in words, so this is hidden from it. */}
          <div aria-hidden="true" className="podium-stage">
            {results.map((item, index) => (
              <Link key={item.variant_id} href={linkTo(item)} tabIndex={-1} className="podium-place" data-place={index + 1}>
                <ModelPhoto image={item.image} fallbackAlt="" plate={false} className="aspect-[4/3] w-full" sizes="(min-width: 1024px) 24rem, 40vw" />
                <span className="podium-step">
                  <Trophy place={index + 1} className="podium-trophy" />
                </span>
              </Link>
            ))}
          </div>

          <ol className="podium-list">
            {results.map((item, index) => {
              const headingId = `contoh-${item.rank}`;
              return (
                <li key={item.variant_id} className="podium-place" data-place={index + 1}>
                  <article aria-labelledby={headingId}>
                    <h3 id={headingId} className="text-xl font-semibold leading-snug">
                      <span aria-hidden="true" className="text-ink-3 lg:hidden">
                        {index + 1}.{" "}
                      </span>
                      <Link href={linkTo(item)} className="text-ink no-underline hover:underline">
                        {item.model_name}
                      </Link>
                    </h3>
                    <p className="mt-1 flex flex-wrap items-baseline gap-x-2.5">
                      <span className="font-display text-2xl font-semibold tabular text-ink">{formatRupiahCompact(item.price.reference)}</span>
                      <span className="text-sm text-ink-2">{priceFitLabel(item.price_fit)}</span>
                    </p>
                    <p className="mb-3 mt-1 text-sm text-ink-2">
                      <span>{CONDITION_LABEL[item.condition]}</span>, {item.variant_title.replaceAll(" · ", ", ")}
                    </p>
                    <VerdictNotes item={item} />
                  </article>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="measure text-sm text-ink-2">
            Harga dan stok bisa berubah, cek lagi di tokonya sebelum beli.
          </p>
          <a href="#mulai" className="btn btn-primary shrink-0">
            Cari buat kebutuhanmu
            <ArrowRight aria-hidden="true" className="size-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
