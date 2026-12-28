"use client";

import Link from "next/link";
import { useSaved } from "@/lib/saved-store";
import type { ModelSummary } from "@/lib/types";
import { ModelCard } from "./model-card";

/** The saved laptops, last saved first. The page sends every laptop; which ones to show is only known in the browser. */
export function SavedList({ models }: { models: ModelSummary[] }) {
  const saved = useSaved();
  if (saved === null) return <div aria-busy="true" className="min-h-64" />;

  const shown = saved.flatMap((id) => models.find((model) => model.id === id) ?? []);
  const gone = saved.length - shown.length;

  return (
    <div className="space-y-6">
      {shown.length === 0 ? (
        <div className="max-w-xl space-y-4">
          <p className="text-lg text-ink-2">Belum ada laptop yang disimpan. Tekan ikon penanda di foto laptop, nanti laptopnya muncul di sini.</p>
          <Link href="/laptop" className="btn btn-primary">
            Lihat daftar laptop
          </Link>
        </div>
      ) : (
        <>
          <p role="status" className="text-ink-2">
            {shown.length} laptop disimpan.
          </p>
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {shown.map((model) => (
              <ModelCard key={model.id} model={model} />
            ))}
          </ul>
        </>
      )}
      {gone > 0 ? <p className="text-sm text-ink-3">{gone} laptop yang kamu simpan sudah tidak ada di daftar kami.</p> : null}
    </div>
  );
}
