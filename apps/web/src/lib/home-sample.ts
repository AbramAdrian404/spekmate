import type { NeedInfo, RecommendationRequest } from "./types";

/**
 * The one question the home page asks the database on every visitor's behalf, to show what a result looks like.
 * It is fixed on purpose (the page stays prebuilt, and the sample doesn't change per visitor) and it is a real
 * consultation: the answer is whatever the database returns today, never copy written by hand.
 */
/**
 * New laptops only: most visitors are buying new. Design graphics up to Rp15 juta, because its answer teaches
 * something: laptops at different prices, and one that comes with a caveat. The cheaper questions all return three
 * near-identical laptops where every part is "Nyaman".
 */
export const HOME_SAMPLE = { needId: "desain-grafis", budget: 15_000_000, condition: "baru", limit: 3 } as const;

/** The sample question, or null when the catalog no longer has that need (then the home page skips the sample). */
export function homeSampleRequest(needs: readonly NeedInfo[]): RecommendationRequest | null {
  if (!needs.some((need) => need.id === HOME_SAMPLE.needId)) return null;
  return { needs: [HOME_SAMPLE.needId], budget_max: HOME_SAMPLE.budget, condition: HOME_SAMPLE.condition, limit: HOME_SAMPLE.limit };
}

/**
 * The question the "Cara menilai" page asks to show one assessment worked through. Design graphics is used because it
 * is judged on five criteria (the others on three), so a radar has real shape, and ten results include laptops that
 * differ from the first. As on the home page it is a real consultation, never text written by hand.
 */
export const METHOD_SAMPLE = { needId: "desain-grafis", budget: 15_000_000, condition: "baru", limit: 10 } as const;

export function methodSampleRequest(needs: readonly NeedInfo[]): RecommendationRequest | null {
  if (!needs.some((need) => need.id === METHOD_SAMPLE.needId)) return null;
  return { needs: [METHOD_SAMPLE.needId], budget_max: METHOD_SAMPLE.budget, condition: METHOD_SAMPLE.condition, limit: METHOD_SAMPLE.limit };
}

/** The status of each criterion that was assessed, in order, as one comparable string. */
function statusVector(item: { criteria: ReadonlyArray<{ status: string }> }): string {
  return item.criteria.filter((criterion) => criterion.status !== "tidak_dinilai").map((criterion) => criterion.status).join("|");
}

/**
 * The laptop to set beside the first result: the lowest-ranked one whose statuses differ from the first's, so the
 * comparison shows a real difference. Null when every result looks the same (then the page shows one laptop only).
 */
export function contrastingResult<T extends { criteria: ReadonlyArray<{ status: string }> }>(results: readonly T[]): T | null {
  if (results.length < 2) return null;
  const first = statusVector(results[0]);
  for (let index = results.length - 1; index > 0; index -= 1) {
    if (statusVector(results[index]) !== first) return results[index];
  }
  return null;
}

/**
 * The hero carousel asks the database once per need: new laptops up to Rp20 juta, best few each. Like the sample
 * above these are real consultations, so every slide quotes a real recommendation for a named need.
 */
export const HERO_SAMPLE = { budget: 20_000_000, condition: "baru", limit: 4 } as const;

export function heroSampleRequests(needs: readonly NeedInfo[]): { need: NeedInfo; request: RecommendationRequest }[] {
  return needs.map((need) => ({
    need,
    request: { needs: [need.id], budget_max: HERO_SAMPLE.budget, condition: HERO_SAMPLE.condition, limit: HERO_SAMPLE.limit },
  }));
}

/** Photos that do not work this large: an advertisement on the laptop's screen, or a file of only 300 pixels. */
const NOT_FOR_LARGE = new Set(["axioo-hype-5-amd-x3-1", "infinix-xbook-15", "infinix-xbook-b14", "infinix-xbook-14-neo"]);

/**
 * One slide per need, each a different laptop: the best result for that need that an earlier slide has not shown
 * already, and whose photo can be shown large when there is one. A need whose results are all taken (or that returned nothing) is left out, so no laptop repeats.
 */
export function pickHeroSlides<R extends { model_id: string }>(perNeed: ReadonlyArray<{ need: NeedInfo; results: readonly R[] }>): { need: NeedInfo; item: R }[] {
  const used = new Set<string>();
  const slides: { need: NeedInfo; item: R }[] = [];
  for (const { need, results } of perNeed) {
    const left = results.filter((result) => !used.has(result.model_id));
    const item = left.find((result) => !NOT_FOR_LARGE.has(result.model_id)) ?? left[0];
    if (!item) continue;
    used.add(item.model_id);
    slides.push({ need, item });
  }
  return slides;
}
