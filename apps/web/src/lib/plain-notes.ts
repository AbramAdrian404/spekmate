import type { Criterion, Recommendation } from "./types";

export interface PlainNotes {
  /** Parts that are comfortably enough for the need. */
  good: string[];
  /** Parts that only just meet it. */
  tight: string[];
  /** Parts that do not meet it. */
  short: string[];
  /** Can the RAM grow later? null when nobody has confirmed it. */
  ram: "bisa" | "tidak" | null;
}

/** "1024 GB" is how the rules count; people say "1 TB". */
const capacity = (text: string) => text.replace(/^(\d+) GB$/, (all, gb) => (Number(gb) >= 1000 ? `${Math.round(Number(gb) / 1000)} TB` : all));

const PART: Record<string, (value: string) => string> = {
  cpu: () => "prosesor",
  gpu: () => "kartu grafis",
  ram: (value) => `RAM ${value}`,
  storage: (value) => `penyimpanan ${capacity(value)}`,
  display: (value) => `layar ${value}`,
  refresh: (value) => `layar ${value}`,
};

/**
 * The verdict as something you would say out loud, taken straight from the engine's own statuses. Nothing is judged
 * here: a part without data, or one the need does not look at, is simply not mentioned.
 */
export function plainNotes(criteria: readonly Pick<Criterion, "key" | "status" | "value_text">[], upgrade?: Recommendation["upgrade"]): PlainNotes {
  const parts = (status: Criterion["status"]) =>
    criteria.flatMap((item) => (item.status === status && item.value_text && PART[item.key] ? [PART[item.key]!(item.value_text)] : []));
  const ram = upgrade?.ram.label ?? "";
  return {
    good: parts("nyaman"),
    tight: parts("cukup"),
    short: parts("kurang"),
    ram: /^lewat slot/i.test(ram) && /bisa dinaikkan/i.test(upgrade?.ram.note ?? "") ? "bisa" : /^menempel/i.test(ram) ? "tidak" : null,
  };
}
