import type { Warning } from "@/lib/types";

export function WarningList({ warnings, note = true }: { warnings: Warning[]; note?: boolean }) {
  if (warnings.length === 0) return null;
  return (
    <section aria-label="Good to know" className="callout flex-col gap-2" data-tone="warn">
      <p className="font-semibold">
        {warnings.length === 1 ? "1 hal yang perlu kamu tahu" : `${warnings.length} hal yang perlu kamu tahu`}
      </p>
      <ul className="space-y-1.5 pl-1">
        {warnings.map((warning) => (
          <li key={warning.code} className="flex gap-2">
            <span className="mt-0.5 shrink-0 rounded bg-surface/60 px-1.5 text-xs font-semibold tabular">{warning.code}</span>
            <span>{warning.text}</span>
          </li>
        ))}
      </ul>
      {note ? <p className="text-sm opacity-90">Ini nggak ngubah hasil di atas, cuma biar kamu tahu.</p> : null}
    </section>
  );
}
