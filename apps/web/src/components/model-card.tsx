import Link from "next/link";
import { shortGpu } from "@/lib/gpu-name";
import { highlightsOf, modelLowPrice } from "@/lib/catalog-browse";
import { formatNumber, formatRupiahCompact, formatStorage } from "@/lib/format";
import { salesStatusLabel } from "@/lib/labels";
import type { ModelSummary, Verdict } from "@/lib/types";
import { CompareToggle } from "./compare-toggle";
import { LaptopArt } from "./laptop-art";
import { ModelPhoto } from "./model-photo";
import { SaveButton } from "./save-button";

const GROUP_ORDER: Verdict[] = ["cocok", "bisa_dengan_catatan", "data_belum_lengkap", "kurang_cocok"];

/** Needs grouped by how well this model does, e.g. "Cocok: Kuliah & kantor, Pemrograman". */
export function groupVerdicts(model: Pick<ModelSummary, "best_verdicts">) {
  return GROUP_ORDER.map((verdict) => ({
    verdict,
    label: model.best_verdicts.find((b) => b.verdict === verdict)?.verdict_label,
    needs: model.best_verdicts.filter((b) => b.verdict === verdict).map((b) => b.short_name),
  })).filter((group) => group.needs.length > 0);
}

/** "8 GB" for one size, "8–16 GB" for a spread. */
export function sizeSpread(sizes: readonly number[]): string | null {
  if (sizes.length === 0) return null;
  const low = sizes[0];
  const high = sizes[sizes.length - 1];
  return low === high ? `${low} GB` : `${low}–${high} GB`;
}

function shortCpu(name: string): string {
  return name.replace(/^(Intel|AMD)\s+/i, "").replace(/\s+with Radeon.*$/i, "");
}

/** "bekas" when that is all there is, because the page is about new laptops unless it says otherwise. */
function conditionNote(conditions: ModelSummary["conditions"]): string | null {
  if (!conditions.includes("bekas")) return null;
  return conditions.includes("baru") ? "baru dan bekas" : "bekas";
}

/** One laptop in the catalog: the picture on its plate, and under it the name, the price and the specs in plain words. */
export function ModelCard({ model }: { model: ModelSummary }) {
  // Only worth a word when the shops no longer sell it as a current model.
  const status = model.sales_status === "dijual" ? null : salesStatusLabel(model.sales_status);
  const href = `/laptop/${encodeURIComponent(model.id)}`;
  const headingId = `model-${model.id}`;
  const { cpus, gpus, ram_gb, storage_gb, screen_inches, weight_kg } = highlightsOf(model);
  const suits = model.best_verdicts.filter((entry) => entry.verdict === "cocok");
  const lead = suits[0] ?? model.best_verdicts.find((entry) => entry.verdict === "bisa_dengan_catatan");
  const lowest = modelLowPrice(model);
  const condition = conditionNote(model.conditions);
  const storage = storage_gb.length ? `${formatStorage(storage_gb[0])}${storage_gb.length > 1 ? `–${formatStorage(storage_gb[storage_gb.length - 1])}` : ""}` : null;

  const chips = [
    cpus[0] ? `${shortCpu(cpus[0].name)}${cpus.length > 1 ? ` +${cpus.length - 1}` : ""}` : null,
    gpus[0] ? `${shortGpu(gpus[0].name)}${gpus.length > 1 ? ` +${gpus.length - 1}` : ""}` : null,
  ].filter(Boolean);
  const sizes = [
    ram_gb.length ? `RAM ${sizeSpread(ram_gb)}` : null,
    storage,
    screen_inches ? `${formatNumber(screen_inches)} inci` : null,
    weight_kg ? `${formatNumber(weight_kg)} kg` : null,
  ].filter(Boolean);

  return (
    <li>
      <article aria-labelledby={headingId} className="group relative flex h-full flex-col">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="photo-plate block aspect-[4/3] rounded-2xl p-5">
          {model.image ? (
            <ModelPhoto image={model.image} fallbackAlt="" className="size-full" plate={false} sizes="(min-width: 1280px) 22rem, (min-width: 640px) 45vw, 90vw" />
          ) : (
            <span className="grid size-full place-items-center">
              <LaptopArt className="w-3/4 max-w-[13rem]" />
            </span>
          )}
        </Link>
        {/* Above the link that covers the whole card. */}
        <SaveButton id={model.id} name={model.name} className="absolute right-2.5 top-2.5 z-10" />

        <div className="flex flex-1 flex-col pt-4">
          <h2 id={headingId} className="text-lg font-semibold leading-snug">
            <Link href={href} className="text-ink no-underline after:absolute after:inset-0 group-hover:underline">
              {model.name}
            </Link>
          </h2>
          {lowest !== null ? (
            <p className="mt-1 text-sm text-ink-3">
              Mulai <span className="price text-2xl">{formatRupiahCompact(lowest)}</span>
              {condition ? <span> {condition}</span> : null}
            </p>
          ) : (
            <p className="mt-1 text-sm text-ink-3">Belum ada catatan harga.</p>
          )}
          {chips.length ? (
            <p className="mt-2 text-ink-2" title={[...cpus, ...gpus].map((part) => part.name).join(", ")}>
              {chips.join(", ")}
            </p>
          ) : null}
          {sizes.length ? <p className="text-ink-2">{sizes.join(", ")}</p> : null}
          {status ? <p className="text-sm text-ink-3">{[model.year ? `Rilis ${model.year}` : null, status.toLowerCase()].filter(Boolean).join(", ")}</p> : null}
          {suits.length > 0 ? (
            <p className="mt-2 text-sm text-ink-2">
              Cocok untuk <span className="font-semibold text-cocok">{suits.map((entry) => entry.short_name).join(", ")}</span>
            </p>
          ) : lead ? (
            <p className="mt-2 text-sm text-ink-2">
              {lead.verdict_label}: {lead.short_name}
            </p>
          ) : null}
          {/* Above the link that covers the whole card. */}
          <CompareToggle id={model.id} name={model.name} className="relative z-10 mt-auto pt-1.5" />
          <span className="sr-only">{model.variant_count === 1 ? "1 konfigurasi" : `${model.variant_count} konfigurasi`}. Lihat detail.</span>
        </div>
      </article>
    </li>
  );
}
