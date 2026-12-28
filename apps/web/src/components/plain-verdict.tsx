import { Fragment } from "react";
import type { PlainNotes } from "@/lib/plain-notes";

/** "a, b, dan c", each part marked on its own. */
function Marked({ parts, mark }: { parts: string[]; mark: "good" | "weak" }) {
  return parts.map((part, index) => (
    <Fragment key={part}>
      {index === 0 ? "" : index < parts.length - 1 ? ", " : parts.length > 2 ? ", dan " : " dan "}
      <mark className={`mark-${mark}`}>{part}</mark>
    </Fragment>
  ));
}

/**
 * What a friend who knows laptops would mark in the brochure: highlighter over what is fine, a red line under what is
 * not. The words say it too, so nothing depends on seeing the colors.
 */
export function PlainVerdict({ need, notes, className }: { need: string; notes: PlainNotes; className?: string }) {
  const { good, tight, short, ram } = notes;
  return (
    <p className={className}>
      {good.length > 0 ? (
        <>
          Buat {need}, <Marked parts={good} mark="good" /> sudah cukup.{" "}
        </>
      ) : null}
      {tight.length > 0 ? (
        <>
          Yang pas-pasan: <Marked parts={tight} mark="weak" />.{" "}
        </>
      ) : null}
      {short.length > 0 ? (
        <>
          Yang kurang: <Marked parts={short} mark="weak" />.{" "}
        </>
      ) : null}
      {ram === "bisa" ? "RAM-nya masih bisa ditambah." : null}
      {ram === "tidak" ? (
        <>
          RAM-nya <mark className="mark-weak">tidak bisa ditambah</mark>.
        </>
      ) : null}
    </p>
  );
}

/** One short line for a small card: the first thing to watch out for, or else whether the RAM can grow. */
export function PlainCatch({ notes, className }: { notes: PlainNotes; className?: string }) {
  const weak = notes.short.length > 0 ? notes.short : notes.tight;
  return (
    <p className={className}>
      {weak.length > 0 ? (
        <>
          {notes.short.length > 0 ? "Kurang di" : "Pas-pasan di"} <Marked parts={weak} mark="weak" />
        </>
      ) : notes.ram === "tidak" ? (
        <>
          RAM-nya <mark className="mark-weak">tidak bisa ditambah</mark>
        </>
      ) : notes.ram === "bisa" ? (
        <>
          RAM-nya <mark className="mark-good">bisa ditambah</mark>
        </>
      ) : (
        "Semua bagiannya cukup"
      )}
    </p>
  );
}
