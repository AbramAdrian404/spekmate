/**
 * One icon and one brand tone per need category, so the same need looks the same everywhere on
 * the site: the consultation's choice cards, its result badges, and the education section.
 *
 * The five tones here are the same five used by the brand stripe (see .tone-* in globals.css), so
 * adding a need-specific color never means inventing a new one. A need id with no entry below
 * (a new need added to the catalog later, or the synthetic "combined" id a multi-need recommendation
 * sometimes carries) falls back to a neutral laptop icon instead of breaking.
 */
import type { ComponentType, SVGProps } from "react";
import { CodeIcon, DesignIcon, FlameIcon, GamepadIcon, LaptopIcon, StudyIcon } from "@/components/icons/spek-icons";

/** Any icon component the site draws: its own two-tone set, or a Lucide icon where a plain glyph is right. */
export type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export type NeedTone = "blue" | "violet" | "mint" | "amber" | "coral";

export interface NeedVisual {
  tone: NeedTone;
  Icon: IconComponent;
}

const NEED_VISUALS: Record<string, NeedVisual> = {
  "kuliah-dan-kantor": { tone: "blue", Icon: StudyIcon },
  "desain-grafis": { tone: "violet", Icon: DesignIcon },
  pemrograman: { tone: "mint", Icon: CodeIcon },
  "game-ringan": { tone: "amber", Icon: GamepadIcon },
  "game-berat": { tone: "coral", Icon: FlameIcon },
};

const FALLBACK: NeedVisual = { tone: "blue", Icon: LaptopIcon };

export function needVisual(needId: string): NeedVisual {
  return NEED_VISUALS[needId] ?? FALLBACK;
}
