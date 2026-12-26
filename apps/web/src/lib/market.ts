import { formatRupiahCompact } from "./format";
import type { PriceBand } from "./types";

const PERCENT = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/** 10.8 -> "11%". The sign is left to the sentence around it. */
export function formatPercent(value: number): string {
  return `${PERCENT.format(Math.abs(value))}%`;
}

/** "Di bawah Rp7 jt", "Rp7–10 jt", "Rp20 jt ke atas". */
export function bandLabel(band: Pick<PriceBand, "low" | "high">): string {
  if (!band.low) return band.high ? `Di bawah ${formatRupiahCompact(band.high)}` : "Semua harga";
  if (!band.high) return `${formatRupiahCompact(band.low)} ke atas`;
  return `${formatRupiahCompact(band.low).replace(/ jt$/, "")}–${formatRupiahCompact(band.high).replace(/^Rp/, "")}`;
}

export type NeedStart = { needId: string; name: string; from: number | null };

/**
 * From which budget at least half of the laptops suit a need, and keep doing so in every band above it.
 * `from` is 0 when that already holds in the cheapest band, null when it never does.
 */
export function needStarts(bands: PriceBand[]): NeedStart[] {
  return (bands[0]?.needs ?? []).map(({ need_id, short_name }) => {
    let from: number | null = null;
    for (const band of [...bands].reverse()) {
      const need = band.needs.find((item) => item.need_id === need_id);
      if (!need || need.suitable * 2 < band.configurations) break;
      from = band.low ?? 0;
    }
    return { needId: need_id, name: short_name, from };
  });
}

/** ["a", "b", "c"] -> "a, b, dan c". */
export function joinWords(words: string[]): string {
  if (words.length < 3) return words.join(" dan ");
  return `${words.slice(0, -1).join(", ")}, dan ${words[words.length - 1]}`;
}

/** The table in words, cheapest first: "Untuk pemrograman, mulai Rp10 jt paling tidak separuhnya cocok." */
export function budgetSentences(bands: PriceBand[]): string[] {
  const starts = needStarts(bands);
  const budgets = [...new Set(starts.flatMap((need) => (need.from === null ? [] : [need.from])))].sort((a, b) => a - b);
  const sentences = budgets.map((from) => {
    const names = joinWords(starts.filter((need) => need.from === from).map((need) => need.name.toLowerCase()));
    return from === 0 ? `Untuk ${names}, yang paling murah pun kebanyakan sudah cocok.` : `Untuk ${names}, mulai ${formatRupiahCompact(from)} paling tidak separuhnya cocok.`;
  });
  const never = starts.filter((need) => need.from === null).map((need) => need.name.toLowerCase());
  if (never.length > 0) sentences.push(`Untuk ${joinWords(never)}, di harga berapa pun yang benar-benar cocok masih sedikit.`);
  return sentences;
}
