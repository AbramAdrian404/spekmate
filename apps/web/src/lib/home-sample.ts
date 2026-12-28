import type { NeedInfo, RecommendationRequest } from "./types";

/**
 * The question the "Cara menilai" page asks to show one assessment worked through. Design graphics is used because it
 * is judged on five criteria (the others on three), so a radar has real shape, and ten results include laptops that
 * differ from the first. It is a real consultation, never text written by hand.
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
