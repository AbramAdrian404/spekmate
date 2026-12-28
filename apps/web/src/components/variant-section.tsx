import { CalendarClock } from "lucide-react";
import { formatDate, specLine } from "@/lib/format";
import { salesStatusLabel, sentenceCase, yesNo } from "@/lib/labels";
import { buildSpecGroups } from "@/lib/specs";
import type { ModelDetail, PriceEstimate as Estimate, PriceHistoryGroup, Variant } from "@/lib/types";
import { NeedMatrix } from "./need-matrix";
import { PortabilityFacts } from "./portability-facts";
import { PriceEstimate } from "./price-estimate";
import { PriceHistory } from "./price-history";
import { PriceList, PriceSummaries } from "./price-list";
import { SpecGroups } from "./spec-groups";
import { UpgradePanel } from "./upgrade-panel";
import { WarningList } from "./warning-list";

function Subsection({ id, title, hint, children }: { id: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-x-10 gap-y-4 border-t border-line py-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <div>
        <h3 id={id} className="text-xl font-semibold">
          {title}
        </h3>
        {hint ? <p className="mt-0.5 text-sm text-ink-3">{hint}</p> : null}
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  );
}

/** One configuration of a model: verdicts first, then upgrade facts, specs, and every recorded price. */
export function VariantSection({ variant, model, history = [], estimate }: { variant: Variant; model: ModelDetail; history?: PriceHistoryGroup[]; estimate?: Estimate }) {
  const headingId = `${variant.id}-judul`;
  const status = salesStatusLabel(variant.sales_status);
  const groups = buildSpecGroups(variant, model);
  const facts = [
    status,
    yesNo(variant.available_new) === "Ya" ? "tersedia baru" : null,
    yesNo(variant.available_used) === "Ya" ? "tersedia bekas" : null,
  ].filter(Boolean);

  return (
    <section id={variant.id} aria-labelledby={headingId} className="scroll-mt-24 border-t border-ink pt-8">
      <header className="mb-8 space-y-1">
        <h2 id={headingId} className="text-2xl font-semibold sm:text-4xl">
          {specLine(variant.title)}
        </h2>
        <p className="text-ink-3">{sentenceCase(facts.join(", "))}</p>
      </header>

      <Subsection id={`${variant.id}-harga`} title="Harga" hint="Dari toko dan marketplace.">
        <PriceSummaries summaries={variant.price_summaries} />
        {estimate ? <PriceEstimate estimate={estimate} /> : null}
        <PriceHistory groups={history} idPrefix={variant.id} />
      </Subsection>

      <Subsection
        id={`${variant.id}-cocok`}
        title="Cocok untuk apa?"
        hint="Klik untuk melihat alasannya."
      >
        <NeedMatrix assessments={variant.assessments} idPrefix={variant.id} />
        <WarningList warnings={variant.warnings} />
      </Subsection>

      <Subsection id={`${variant.id}-dibawa`} title="Enak dibawa?" hint="Baterai ditulis dalam kapasitas, bukan lama pakai.">
        <PortabilityFacts portability={variant.portability} />
      </Subsection>

      <Subsection id={`${variant.id}-upgrade`} title="Bisa di-upgrade?">
        <UpgradePanel variant={variant} />
      </Subsection>

      <Subsection id={`${variant.id}-spek`} title="Spesifikasi">
        <SpecGroups groups={groups} idPrefix={variant.id} />
      </Subsection>

      {variant.editor_note ? (
        <aside className="callout mb-8" data-tone="info" aria-label="Catatan kami">
          <div className="space-y-1">
            <p className="font-semibold">Catatan kami</p>
            <p>{variant.editor_note}</p>
          </div>
        </aside>
      ) : null}

      {variant.prices.length > 0 ? (
        <Subsection
          id={`${variant.id}-catatan-harga`}
          title="Semua catatan harga"
          hint="Harga terbaru ada di tautan sumbernya."
        >
          <PriceList prices={variant.prices} />
          <p className="flex items-center gap-2 text-sm text-ink-3">
            <CalendarClock aria-hidden="true" className="size-4" />
            Catatan paling baru bertanggal{" "}
            {formatDate(
              variant.prices
                .map((price) => price.checked_on)
                .filter((date): date is string => Boolean(date))
                .sort()
                .at(-1),
            ) ?? "(belum ada tanggal)"}
            .
          </p>
        </Subsection>
      ) : null}
    </section>
  );
}
