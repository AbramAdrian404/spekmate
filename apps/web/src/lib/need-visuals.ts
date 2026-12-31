/**
 * One brand tone per need category, so the same need has the same color everywhere on the site. No icons: a small
 * drawing beside every label said nothing the label did not.
 *
 * The five tones are the .tone-* classes in globals.css. A need id with no entry below (a new need added to the
 * catalog later, or the synthetic "combined" id a multi-need recommendation sometimes carries) falls back to blue.
 */
export type NeedTone = "blue" | "violet" | "mint" | "amber" | "coral";

export interface NeedVisual {
  tone: NeedTone;
}

const NEED_VISUALS: Record<string, NeedVisual> = {
  "kuliah-dan-kantor": { tone: "blue" },
  "desain-grafis": { tone: "violet" },
  pemrograman: { tone: "mint" },
  "game-ringan": { tone: "amber" },
  "game-berat": { tone: "coral" },
};

const FALLBACK: NeedVisual = { tone: "blue" };

export function needVisual(needId: string): NeedVisual {
  return NEED_VISUALS[needId] ?? FALLBACK;
}
