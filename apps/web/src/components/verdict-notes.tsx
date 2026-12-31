import { plainNotes } from "@/lib/plain-notes";
import type { Recommendation } from "@/lib/types";
import { VerdictBadge } from "./verdict-badge";

const list = new Intl.ListFormat("id", { type: "conjunction" });

/** The verdict and what it rests on, as two or three short sentences. The statuses are the engine's own. */
export function VerdictNotes({ item }: { item: Pick<Recommendation, "verdict" | "verdict_label" | "criteria" | "upgrade"> }) {
  const { good, tight, short, ram } = plainNotes(item.criteria, item.upgrade);
  return (
    <div className="space-y-1 text-[0.95rem] text-ink-2">
      <p>
        <VerdictBadge verdict={item.verdict} label={item.verdict_label} />
      </p>
      {short.length > 0 ? <p>Kurang di {list.format(short)}.</p> : null}
      {tight.length > 0 ? <p>Pas-pasan di {list.format(tight)}.</p> : null}
      {good.length > 0 ? <p>Yang sudah aman: {list.format(good)}.</p> : null}
      <p>
        {ram === "bisa" ? "RAM bisa di-upgrade" : ram === "tidak" ? "RAM soldered, nggak bisa ditambah" : `RAM: ${item.upgrade.ram.label.toLowerCase()}`}. Storage:{" "}
        {item.upgrade.storage.label.toLowerCase()}.
      </p>
    </div>
  );
}
