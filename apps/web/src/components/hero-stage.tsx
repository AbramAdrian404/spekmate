import { formatDate, formatRupiahCompact, formatRupiahRange } from "@/lib/format";
import { CONDITION_LABEL } from "@/lib/labels";
import type { Recommendation } from "@/lib/types";
import { MissingPhoto } from "./missing-photo";
import { ModelPhoto } from "./model-photo";
import { VerdictBadge } from "./verdict-badge";

interface HeroStageProps {
  /** The first real result of the sample question. When there is none, the card says what the site checks instead of quoting numbers. */
  featured: Recommendation | null;
  needName: string | null;
}

/**
 * One real recommendation as a card: the photo on a panel in the color of its need, then name, verdict and price.
 * Everything comes from the database, never invented. The same laptop has its own page, so all of this is hidden from
 * screen readers.
 */
export function HeroStage({ featured, needName }: HeroStageProps) {
  const price = featured?.price;
  const checked = formatDate(price?.last_checked);

  if (!featured || !price) {
    return (
      <div aria-hidden="true" className="card pt-4">
        <ul className="space-y-2 font-medium text-ink">
          <li>Harga bertanggal, ada sumbernya</li>
          <li>Aturan penilaian terbuka</li>
          <li>Info upgrade RAM dan SSD</li>
        </ul>
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="text-left">
      <div className="hero-shelf rounded-xl px-8 py-6">
        {featured.image ? (
          <ModelPhoto image={featured.image} fallbackAlt={featured.model_name} plate={false} priority className="aspect-[16/9] w-full" sizes="(min-width: 1024px) 32rem, 92vw" />
        ) : (
          <div className="h-40">
            <MissingPhoto name={featured.model_name} />
          </div>
        )}
      </div>
      <div className="pt-4">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0 flex-1 basis-44">
            <p className="text-lg font-bold leading-snug text-ink">{featured.model_name}</p>
            <p className="mt-0.5 text-ink-2">{needName ? `Untuk ${needName.toLowerCase()}` : "Hasil rekomendasi"}</p>
          </div>
          <VerdictBadge verdict={featured.verdict} label={featured.verdict_label} size="sm" className="mt-1" />
        </div>
        <p className="mt-4 text-sm text-ink-2">Harga acuan · {CONDITION_LABEL[featured.condition].toLowerCase()}</p>
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-display text-3xl font-bold tabular text-ink">{formatRupiahCompact(price.reference)}</span>
          <span className="text-sm text-ink-2 tabular">{formatRupiahRange(price.low, price.high)}</span>
        </p>
        <p className="mt-3 text-sm text-ink-2">
          RAM: {featured.upgrade.ram.label}. Penyimpanan: {featured.upgrade.storage.label}.{checked ? ` Dicek ${checked}.` : null}
        </p>
      </div>
    </div>
  );
}
