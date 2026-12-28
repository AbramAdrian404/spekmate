import { BUDGET_SUGGESTIONS } from "./consult";
import { plainNotes, type PlainNotes } from "./plain-notes";
import type { ModelImage, NeedInfo, Recommendation, RecommendationRequest, Verdict } from "./types";

/**
 * The home page answers its own question. For every need and every budget in the sentence it runs a real consultation
 * while the page is built, so changing a word shows the new laptops at once. The laptops, their order and their verdicts
 * are the engine's own. The only thing done here is showing a model once, with its best configuration, instead of twice.
 *
 * New laptops only: with used ones mixed in, the cheap budgets fill up with ten-year-old office models, which says
 * little to someone buying their first laptop. The full form on /konsultasi can ask for used ones.
 */
export const HOME_BUDGETS = BUDGET_SUGGESTIONS;
/** What the page answers before anyone has chosen. */
export const DEFAULT_NEED = "pemrograman";
export const DEFAULT_BUDGET = 15_000_000;
export const HOME_CONDITION = "baru";
const SHOWN = 4;
/** Asked for more than is shown, because several of the best results can be configurations of one model. */
const ASKED = 10;

export interface HomeLaptop {
  variantId: string;
  modelId: string;
  name: string;
  specs: string;
  price: number;
  verdict: Verdict;
  verdictLabel: string;
  image: ModelImage | null;
  notes: PlainNotes;
}

export interface HomeAnswers {
  laptops: Record<string, HomeLaptop>;
  /** Per need and budget (see answerKey) the variant ids, best first. A key is absent when that question failed to load. */
  picks: Record<string, string[]>;
}

export const answerKey = (needId: string, budget: number) => `${needId}|${budget}`;

export function homeQuestions(needs: readonly NeedInfo[]): { key: string; request: RecommendationRequest }[] {
  return needs.flatMap((need) =>
    HOME_BUDGETS.map((budget) => ({
      key: answerKey(need.id, budget),
      request: { needs: [need.id], budget_max: budget, condition: HOME_CONDITION, limit: ASKED },
    })),
  );
}

/** "AMD Ryzen 5 3501U · 8 GB RAM · 256 GB · Windows 11" as "AMD Ryzen 5 3501U, 8 GB RAM, 256 GB". */
export function shortSpecs(title: string): string {
  return title
    .split(" · ")
    .filter((part) => !/^(windows|macos|chrome ?os|linux|dos)/i.test(part))
    .join(", ");
}

export function collectAnswers(results: readonly { key: string; results: readonly Recommendation[] | null }[]): HomeAnswers {
  const answers: HomeAnswers = { laptops: {}, picks: {} };
  for (const { key, results: found } of results) {
    if (!found) continue;
    const firsts = found.filter((item, index) => found.findIndex((other) => other.model_id === item.model_id) === index).slice(0, SHOWN);
    answers.picks[key] = firsts.map((item) => item.variant_id);
    for (const item of firsts) {
      // The verdict belongs to one need, so the same laptop may be stored once per need.
      answers.laptops[`${key.split("|")[0]}|${item.variant_id}`] = {
        variantId: item.variant_id,
        modelId: item.model_id,
        name: item.model_name,
        specs: shortSpecs(item.variant_title),
        price: item.price.reference,
        verdict: item.verdict,
        verdictLabel: item.verdict_label,
        image: item.image ?? null,
        notes: plainNotes(item.criteria, item.upgrade),
      };
    }
  }
  return answers;
}

/** The laptops for one sentence, or null when that question could not be loaded. */
export function answerFor(answers: HomeAnswers, needId: string, budget: number): HomeLaptop[] | null {
  const ids = answers.picks[answerKey(needId, budget)];
  return ids ? ids.map((id) => answers.laptops[`${needId}|${id}`]) : null;
}

/** The lowest budget in the sentence that does have laptops for this need, for when the chosen one has none. */
export function firstBudgetWith(answers: HomeAnswers, needId: string): number | null {
  return HOME_BUDGETS.find((budget) => (answers.picks[answerKey(needId, budget)]?.length ?? 0) > 0) ?? null;
}
