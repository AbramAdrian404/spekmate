import { formatDate, formatRupiahCompact, formatRupiahRange } from "@/lib/format";
import { CONDITION_LABEL } from "@/lib/labels";
import type { Recommendation } from "@/lib/types";
import { HeroLaptop } from "./hero-laptop";
import { ModelPhoto } from "./model-photo";
import { VerdictBadge } from "./verdict-badge";

interface HeroStageProps {
  /** The first real result of the sample question. When there is none, the label says what the site checks instead of quoting numbers. */
  featured: Recommendation | null;
  needName: string | null;
}

/**
 * The hero picture: a laptop on a shelf with a shelf label under it, the way an electronics shop shows one. The label
 * quotes a real recommendation from the database (name, price with its date, verdict, what can be upgraded), never
 * invented numbers. The same laptop has its own page, so all of this is hidden from screen readers.
 */
export function HeroStage({ featured, needName }: HeroStageProps) {
  const price = featured?.price;
  const checked = formatDate(price?.last_checked);

  return (
    <div aria-hidden="true">
      <div className="hero-shelf rounded-t-lg px-6 pt-8 pb-6 sm:px-12">
        {featured?.image ? (
          <ModelPhoto image={featured.image} fallbackAlt={featured.model_name} plate={false} priority className="aspect-[16/10] w-full" sizes="(min-width: 1024px) 34rem, 92vw" fallback={<HeroLaptop className="h-auto w-full" />} />
        ) : (
          <HeroLaptop className="h-auto w-full" />
        )}
      </div>

      <div className="shelf-label rounded-b-lg text-left">
        {featured && price ? (
          <>
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 p-4 sm:p-5">
              <div className="min-w-0 flex-1 basis-48">
                <p className="text-lg font-bold leading-snug text-ink">{featured.model_name}</p>
                <p className="mt-0.5 text-sm text-ink-2">{needName ? `Untuk ${needName.toLowerCase()}` : "Hasil rekomendasi"}</p>
                <VerdictBadge verdict={featured.verdict} label={featured.verdict_label} size="sm" className="mt-2.5" />
              </div>
              <div className="sm:text-right">
                <p className="text-sm text-ink-2">Harga acuan · {CONDITION_LABEL[featured.condition].toLowerCase()}</p>
                <p className="font-display text-4xl font-extrabold leading-tight tabular text-ink">{formatRupiahCompact(price.reference)}</p>
                <p className="text-sm text-ink-2 tabular">{formatRupiahRange(price.low, price.high)}</p>
              </div>
            </div>
            <dl className="grid border-t border-line-strong text-sm sm:grid-cols-[1fr_1fr_auto]">
              <div className="border-b border-line px-4 py-2.5 sm:border-r sm:border-b-0 sm:px-5">
                <dt className="text-ink-3">RAM</dt>
                <dd className="font-medium text-ink">{featured.upgrade.ram.label}</dd>
              </div>
              <div className="px-4 py-2.5 sm:px-5">
                <dt className="text-ink-3">Penyimpanan</dt>
                <dd className="font-medium text-ink">{featured.upgrade.storage.label}</dd>
              </div>
              {checked ? (
                <div className="border-t border-line px-4 py-2.5 text-ink-3 sm:border-t-0 sm:border-l sm:px-5">Dicek {checked}</div>
              ) : null}
            </dl>
          </>
        ) : (
          <ul className="space-y-1.5 p-5 font-medium text-ink">
            <li>Harga bertanggal, ada sumbernya</li>
            <li>Aturan penilaian terbuka</li>
            <li>Info upgrade RAM dan SSD</li>
          </ul>
        )}
      </div>
    </div>
  );
}
