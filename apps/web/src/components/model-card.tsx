import { ArrowRight } from "lucide-react";
import { CpuIcon as Cpu, GpuIcon as MonitorPlay, RamIcon as MemoryStick, StorageIcon as HardDrive } from "./icons/spek-icons";
import Link from "next/link";
import { highlightsOf, modelLowPrice } from "@/lib/catalog-browse";
import { formatRupiahCompact, formatStorage } from "@/lib/format";
import { CONDITION_LABEL, salesStatusLabel } from "@/lib/labels";
import { needVisual } from "@/lib/need-visuals";
import type { ModelSummary, Verdict } from "@/lib/types";
import { MissingPhoto } from "./missing-photo";
import { ModelPhoto } from "./model-photo";
import { SpecChip } from "./spec-chip";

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

/** A catalog card: the picture leads, then the name, the price and four spec chips. Everything else lives on the detail page. */
export function ModelCard({ model }: { model: ModelSummary }) {
  const status = salesStatusLabel(model.sales_status);
  const href = `/laptop/${encodeURIComponent(model.id)}`;
  const headingId = `model-${model.id}`;
  const { cpus, gpus, ram_gb, storage_gb } = highlightsOf(model);
  const suits = model.best_verdicts.filter((entry) => entry.verdict === "cocok");
  const lead = suits[0] ?? model.best_verdicts.find((entry) => entry.verdict === "bisa_dengan_catatan");
  const lowest = modelLowPrice(model);
  const topGpu = gpus[0];
  const storage = storage_gb.length ? `${formatStorage(storage_gb[0])}${storage_gb.length > 1 ? `–${formatStorage(storage_gb[storage_gb.length - 1])}` : ""}` : null;

  return (
    <li className="@container">
      <article aria-labelledby={headingId} className="product-card group relative flex h-full flex-col">
        <Link href={href} tabIndex={-1} aria-hidden="true" className={`product-media relative block aspect-[16/10] `}>
          {model.image ? (
            <span className="absolute inset-0">
              <ModelPhoto image={model.image} fallbackAlt="" className="size-full" plate={false} sizes="(min-width: 1280px) 22rem, (min-width: 640px) 45vw, 90vw" />
            </span>
          ) : (
            <MissingPhoto name={model.name} />
          )}
          <span className="absolute left-0 top-0 flex flex-wrap gap-1.5">
            {model.conditions.map((condition) => (
              <span key={condition} className="rounded-sm bg-surface px-1.5 text-xs font-semibold text-ink">
                {CONDITION_LABEL[condition]}
              </span>
            ))}
          </span>
        </Link>

        <div className="flex flex-1 flex-col gap-2 pt-3">
          <header className="space-y-1">
            <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink-3">
              {model.brand ? <span className="font-medium text-ink-2">{model.brand}</span> : null}
              {model.year ? <span>Rilis {model.year}</span> : null}
              {status ? <span className="tag">{status}</span> : null}
            </p>
            <h2 id={headingId} className="text-lg font-semibold leading-snug">
              <Link href={href} className="text-ink no-underline after:absolute after:inset-0 hover:underline">
                {model.name}
              </Link>
            </h2>
          </header>

          <p className="text-ink">
            {lowest !== null ? (
              <>
                <span className="text-sm text-ink-3">Mulai </span>
                <span className="font-display text-2xl font-semibold tabular">{formatRupiahCompact(lowest)}</span>
              </>
            ) : (
              <span className="text-sm text-ink-3">Belum ada catatan harga.</span>
            )}
          </p>

          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {cpus[0] ? (
              <SpecChip Icon={Cpu} title={cpus.map((cpu) => cpu.name).join(", ")}>
                {shortCpu(cpus[0].name)}
                {cpus.length > 1 ? ` +${cpus.length - 1}` : ""}
              </SpecChip>
            ) : null}
            {ram_gb.length ? <SpecChip Icon={MemoryStick}>{sizeSpread(ram_gb)}</SpecChip> : null}
            {storage ? <SpecChip Icon={HardDrive}>{storage}</SpecChip> : null}
            {topGpu ? (
              <SpecChip Icon={MonitorPlay} title={topGpu.name}>
                {topGpu.kind === "terpisah" ? "GPU terpisah" : "GPU bawaan"}
              </SpecChip>
            ) : null}
          </div>

          <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
            {suits.slice(0, 2).map((entry) => {
              const { Icon } = needVisual(entry.need_id);
              return (
                <span key={entry.need_id} className="badge badge-sm" data-tone="cocok" data-verdict="cocok">
                  <Icon aria-hidden="true" className="size-3.5 shrink-0" />
                  <span className="sr-only">Cocok untuk </span>
                  {entry.short_name}
                </span>
              );
            })}
            {suits.length === 0 && lead ? <span className="text-sm text-ink-2">{lead.verdict_label}: {lead.short_name}</span> : null}
            <ArrowRight aria-hidden="true" className="ml-auto size-5 text-ink-3 group-hover:text-ink" />
          </div>
          <span className="sr-only">
            {model.variant_count === 1 ? "1 konfigurasi" : `${model.variant_count} konfigurasi`}. Lihat detail.
          </span>
        </div>
      </article>
    </li>
  );
}
