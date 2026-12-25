"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type CSSProperties, useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { type CompareColumn, MAX_COMPARE, compareGroups, compareHref } from "@/lib/compare";
import { setPicks } from "@/lib/compare-store";
import type { SearchEntry } from "@/lib/laptop-search";
import type { ModelDetail } from "@/lib/types";
import { LaptopSearch } from "./laptop-search";
import { ModelPhoto } from "./model-photo";
import { VerdictBadge } from "./verdict-badge";

function betterWord(label: string, count: number): string {
  const word = label.startsWith("Harga") ? "murah" : label === "Bobot" ? "ringan" : ["Baterai", "RAM", "Penyimpanan"].includes(label) ? "besar" : "tinggi";
  return `${count > 2 ? "Paling" : "Lebih"} ${word}`;
}

/** Side by side: one column per laptop, one row per fact. The better number in a row says so in words. */
export function CompareTable({ models, entries }: { models: ModelDetail[]; entries: SearchEntry[] }) {
  const router = useRouter();
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const ids = models.map((model) => model.id);

  // The address decides what is compared. The tick boxes elsewhere follow it, so both always say the same thing.
  const picked = JSON.stringify(models.map(({ id, name }) => ({ id, name })));
  useEffect(() => {
    const next = JSON.parse(picked) as { id: string; name: string }[];
    if (next.length > 0) setPicks(next);
  }, [picked]);

  const show = (next: string[]) => {
    if (next.length === 0) setPicks([]);
    router.push(compareHref(next));
  };

  const columns: CompareColumn[] = models.flatMap((model) => {
    const variant = model.variants.find((item) => item.id === chosen[model.id]) ?? model.variants[0];
    return variant ? [{ model, variant }] : [];
  });

  return (
    <div className="space-y-8">
      {models.length < MAX_COMPARE ? (
        <div className="max-w-xl">
          <p className="field-label">{models.length === 0 ? "Laptop pertama" : models.length === 1 ? "Laptop kedua" : "Tambah satu lagi"}</p>
          <LaptopSearch
            key={ids.join()}
            entries={entries.filter((entry) => !ids.includes(entry.id))}
            inputId="cari-bandingkan"
            placeholder="Cari nama laptop"
            className="h-12 pl-4 pr-2"
            inputClassName="text-base"
            onPick={(entry) => show([...ids, entry.id])}
          />
        </div>
      ) : null}

      {columns.length > 0 ? (
        <div className="table-wrap bg-surface">
          <table className="compare-table" style={{ "--columns": columns.length } as CSSProperties}>
            <caption className="sr-only">Perbandingan {columns.map(({ model }) => model.name).join(", ")}</caption>
            <thead>
              <tr>
                <td />
                {columns.map(({ model, variant }) => (
                  <th key={model.id} scope="col">
                    {model.image ? <ModelPhoto image={model.image} fallbackAlt="" className="mb-3 aspect-[4/3] w-full max-w-[13rem]" sizes="13rem" /> : null}
                    <Link href={`/laptop/${encodeURIComponent(model.id)}`} className="text-base font-semibold text-ink no-underline hover:underline">
                      {model.name}
                    </Link>
                    {model.variants.length > 1 ? (
                      <select
                        aria-label={`Konfigurasi ${model.name}`}
                        value={variant.id}
                        onChange={(event) => setChosen((current) => ({ ...current, [model.id]: event.target.value }))}
                        className="field-input mt-2 min-h-10 px-3 py-1.5 text-sm"
                      >
                        {model.variants.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.title}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="mt-1 block text-sm font-normal text-ink-3">{variant.title}</span>
                    )}
                    <button type="button" onClick={() => show(ids.filter((id) => id !== model.id))} className="mt-2 inline-flex min-h-9 cursor-pointer items-center gap-1 text-sm font-medium text-ink-2 hover:text-ink">
                      <X aria-hidden="true" className="size-4" />
                      Hapus<span className="sr-only"> {model.name}</span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            {compareGroups(columns).map((group) => (
              <tbody key={group.title}>
                <tr>
                  <th scope="colgroup" colSpan={columns.length + 1} className="compare-group">
                    {group.title}
                  </th>
                </tr>
                {group.rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {row.cells.map((cell, index) => (
                      <td key={columns[index].model.id}>
                        {cell.verdict && cell.text ? (
                          <VerdictBadge verdict={cell.verdict} label={cell.text} size="sm" />
                        ) : (
                          <span className={cn("block", cell.text ? "text-ink" : "text-ink-3", row.better[index] && "font-semibold")}>{cell.text ?? (cell.detail ? "-" : "Belum diketahui")}</span>
                        )}
                        {cell.detail ? <span className="block text-sm text-ink-3">{cell.detail}</span> : null}
                        {row.better[index] ? <span className="block text-sm font-medium text-[var(--cocok-fg)]">{betterWord(row.label, columns.length)}</span> : null}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      ) : null}
    </div>
  );
}
