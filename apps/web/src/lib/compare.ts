/** Comparing laptops the visitor picked: which ones, and what goes in each row. Every value comes from the API. */
import { formatNumber, formatRupiahCompact, formatStorage } from "./format";
import type { ModelDetail, Portability, Variant, Verdict } from "./types";

export const MAX_COMPARE = 3;

export interface ComparePick {
  id: string;
  name: string;
}

/** The ids in ?laptop=a,b (or repeated), without duplicates, at most MAX_COMPARE. */
export function parseCompare(value: string | string[] | undefined): string[] {
  const parts = (Array.isArray(value) ? value : [value ?? ""]).flatMap((part) => part.split(","));
  return [...new Set(parts.map((part) => part.trim()).filter(Boolean))].slice(0, MAX_COMPARE);
}

export function compareHref(ids: readonly string[]): string {
  return ids.length ? `/bandingkan?laptop=${ids.map(encodeURIComponent).join(",")}` : "/bandingkan";
}

export interface CompareCell {
  text: string | null;
  detail?: string | null;
  verdict?: Verdict;
}

export interface CompareRow {
  label: string;
  cells: CompareCell[];
  /** Which columns hold the better value. All false when they tie, when one is unknown, or when "better" makes no sense. */
  better: boolean[];
}

export interface CompareGroup {
  title: string;
  rows: CompareRow[];
}

export interface CompareColumn {
  model: ModelDetail;
  variant: Variant;
}

type Direction = "low" | "high";

/** The best column(s). Only when every value is known and they are not all the same. */
export function betterOf(values: ReadonlyArray<number | null | undefined>, direction: Direction): boolean[] {
  const none = values.map(() => false);
  if (values.length < 2 || values.some((value) => value === null || value === undefined)) return none;
  const known = values as number[];
  const best = direction === "low" ? Math.min(...known) : Math.max(...known);
  return known.every((value) => value === best) ? none : known.map((value) => value === best);
}

const carry = (portability: Portability, key: string) => portability.criteria.find((criterion) => criterion.key === key)?.value_text ?? null;

export function compareGroups(columns: readonly CompareColumn[]): CompareGroup[] {
  const row = (label: string, cell: (column: CompareColumn) => CompareCell, rank?: [(column: CompareColumn) => number | null | undefined, Direction]): CompareRow => ({
    label,
    cells: columns.map(cell),
    better: rank ? betterOf(columns.map(rank[0]), rank[1]) : columns.map(() => false),
  });
  const price = (condition: "baru" | "bekas") => {
    const find = ({ variant }: CompareColumn) => variant.price_summaries.find((summary) => summary.condition === condition);
    if (!columns.some(find)) return [];
    return [
      row(
        `Harga ${condition}`,
        (column) => {
          const summary = find(column);
          return summary ? { text: formatRupiahCompact(summary.reference) } : { text: null, detail: "Belum ada catatan harga" };
        },
        [(column) => find(column)?.reference, "low"],
      ),
    ];
  };
  const needs = columns[0]?.variant.assessments ?? [];

  return [
    { title: "Harga", rows: [...price("baru"), ...price("bekas")] },
    {
      title: "Cocok untuk",
      rows: needs.map((need) =>
        row(need.need_name, ({ variant }) => {
          const found = variant.assessments.find((assessment) => assessment.need_id === need.need_id);
          return { text: found?.verdict_label ?? null, verdict: found?.verdict };
        }),
      ),
    },
    {
      title: "Dibawa tiap hari",
      rows: [
        row("Kesimpulan", ({ variant }) => ({ text: variant.portability.label, verdict: variant.portability.verdict })),
        row("Bobot", ({ variant }) => ({ text: carry(variant.portability, "weight") }), [({ variant }) => variant.specs.weight_kg, "low"]),
        row("Baterai", ({ variant }) => ({ text: carry(variant.portability, "battery") }), [({ variant }) => variant.specs.battery_wh, "high"]),
        row("Ukuran layar", ({ variant }) => ({ text: carry(variant.portability, "screen") })),
      ],
    },
    {
      title: "Performa",
      rows: [
        row("Prosesor", ({ variant: { specs } }) => ({ text: specs.cpu?.name ?? null, detail: specs.cpu?.tier ? `Tingkat ${specs.cpu.tier} dari 5` : null }), [({ variant }) => variant.specs.cpu?.tier, "high"]),
        row("Kartu grafis", ({ variant: { specs } }) => ({ text: specs.gpu?.name ?? null, detail: specs.gpu?.tier ? `Tingkat ${specs.gpu.tier} dari 5` : null }), [({ variant }) => variant.specs.gpu?.tier, "high"]),
        row("RAM", ({ variant: { specs } }) => ({ text: specs.ram.gb ? `${formatNumber(specs.ram.gb)} GB` : null, detail: specs.ram.layout_label }), [({ variant }) => variant.specs.ram.gb, "high"]),
        row("Penyimpanan", ({ variant: { specs } }) => ({ text: specs.storage.gb ? formatStorage(specs.storage.gb) : null, detail: specs.storage.replaceable_label }), [({ variant }) => variant.specs.storage.gb, "high"]),
      ],
    },
    {
      title: "Layar",
      rows: [
        row("Jenis layar", ({ variant }) => ({ text: variant.specs.display.panel ?? null })),
        row("Resolusi", ({ variant }) => ({ text: variant.specs.display.resolution ?? null })),
        row("Refresh rate", ({ variant }) => ({ text: variant.specs.display.refresh_hz ? `${formatNumber(variant.specs.display.refresh_hz)} Hz` : null }), [({ variant }) => variant.specs.display.refresh_hz, "high"]),
      ],
    },
    {
      title: "Lainnya",
      rows: [
        row("Sistem operasi", ({ variant }) => ({ text: variant.specs.os ?? null })),
        row("Tahun rilis", ({ model }) => ({ text: model.year ? String(model.year) : null })),
      ],
    },
  ].filter((group) => group.rows.length > 0);
}
