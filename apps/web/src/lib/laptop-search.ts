/**
 * Suggestions for the search box. The catalog is small, so the box gets a slim list once and answers as you type.
 * The words are matched the same way as in the catalog (see `searchText`), so "see all" never shows fewer laptops.
 */
import { highlightsOf, modelLowPrice, searchText, wordsOf } from "./catalog-browse";
import { shortGpu } from "./gpu-name";
import type { ModelSummary } from "./types";

export interface SearchEntry {
  id: string;
  name: string;
  /** First processor and graphics chip, short enough to read under the name. */
  detail: string;
  /** Lowest recorded price, or null when there is none. */
  price: number | null;
  text: string;
}

export function searchEntries(models: readonly ModelSummary[]): SearchEntry[] {
  return models.map((model) => ({
    id: model.id,
    name: model.name,
    detail: [...highlightsOf(model).cpus.slice(0, 1).map((cpu) => cpu.name), ...highlightsOf(model).gpus.slice(0, 1).map((gpu) => shortGpu(gpu.name))].join(", "),
    price: modelLowPrice(model),
    text: searchText(model),
  }));
}

/** Laptops that hold every word typed. Those with the words in the name come before those with them in the specs. */
export function findLaptops(entries: readonly SearchEntry[], query: string): SearchEntry[] {
  const words = wordsOf(query);
  if (words.length === 0) return [];
  const inName = (entry: SearchEntry) => words.every((word) => entry.name.toLowerCase().includes(word));
  return entries
    .filter((entry) => words.every((word) => entry.text.includes(word)))
    .sort((a, b) => Number(inName(b)) - Number(inName(a)) || a.name.localeCompare(b.name, "id"));
}
