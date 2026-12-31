"use client";

import { type ReactNode, useId, useState } from "react";
import type { Methodology } from "@/lib/types";

/**
 * "Kenali komponennya": one tab per part of a laptop, each told as an everyday comparison and a small picture, then
 * the real limits the engine uses for that part (read from the rules, never typed here). The pictures are
 * illustrations of an idea, not measurements, and say so where they could be read as numbers.
 */
type Topic = {
  key: string;
  title: string;
  tone: string;
  /** The part in one line, as an everyday comparison. */
  like: string;
  /** Why it matters, in two short sentences at most. */
  why: string;
  Picture: () => ReactNode;
  /** The criteria keys in the rules that this part covers. */
  criteria: string[];
};

const TOPICS: Topic[] = [
  {
    key: "cpu",
    title: "Prosesor",
    tone: "blue",
    like: "Otaknya laptop. Kayak koki di dapur: makin gesit, makin cepat semua masakan jadi.",
    why: "Ngaruh ke cepatnya buka aplikasi dan lancarnya kerjaan berat kayak export video atau compile kode.",
    Picture: CpuPicture,
    criteria: ["cpu"],
  },
  {
    key: "ram",
    title: "RAM",
    tone: "violet",
    like: "Meja kerja. Makin luas mejanya, makin banyak yang bisa dibuka bareng.",
    why: "Kalau RAM penuh, laptop mulai lemot pas banyak tab dan aplikasi kebuka.",
    Picture: RamPicture,
    criteria: ["ram"],
  },
  {
    key: "storage",
    title: "Storage",
    tone: "amber",
    like: "Lemari. Kapasitasnya soal seberapa banyak yang muat, jenisnya soal seberapa cepat barangnya diambil.",
    why: "SSD jauh lebih cepat dibanding HDD: laptop nyala dan buka aplikasi jadi lebih cepat.",
    Picture: StoragePicture,
    criteria: ["storage"],
  },
  {
    key: "gpu",
    title: "GPU",
    tone: "coral",
    like: "Tukang gambarnya laptop. Yang integrated numpang tenaga prosesor, yang dedicated (kayak GeForce RTX) punya tenaga sendiri.",
    why: "Penting buat game 3D dan render. Buat ngetik dan browsing, yang integrated sudah cukup.",
    Picture: GpuPicture,
    criteria: ["gpu"],
  },
  {
    key: "display",
    title: "Layar",
    tone: "mint",
    like: "Panel ngaruh ke warna dan sudut pandang, refresh rate ngaruh ke mulusnya gerakan.",
    why: "Panel bagus bikin warna lebih akurat. Refresh rate tinggi bikin gerakan di game lebih mulus.",
    Picture: DisplayPicture,
    criteria: ["display", "refresh"],
  },
  {
    key: "lainnya",
    title: "Baterai & berat",
    tone: "blue",
    like: "Penting kalau laptopnya sering dibawa.",
    why: "Berat, kapasitas baterai, dan ukuran layar dinilai terpisah. Centang \"Sering dibawa\" di Cari rekomendasi biar ikut dihitung.",
    Picture: CarryPicture,
    criteria: [],
  },
];

export function ComponentGuide({ needs }: { needs: Methodology["needs"] }) {
  const base = useId();
  const [active, setActive] = useState(0);
  const topic = TOPICS[active];
  const { Picture } = topic;

  return (
    <div className="guide">
      <div role="tablist" aria-label="Komponen laptop" className="flex flex-wrap gap-2">
        {TOPICS.map((item, index) => {
          const on = index === active;
          return (
            <button
              key={item.key}
              id={`${base}-tab-${item.key}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`${base}-panel`}
              tabIndex={on ? 0 : -1}
              className={`tone-${item.tone} hero-tab`}
              data-selected={on}
              onClick={() => setActive(index)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                  const step = event.key === "ArrowRight" ? 1 : -1;
                  const next = (index + step + TOPICS.length) % TOPICS.length;
                  setActive(next);
                  document.getElementById(`${base}-tab-${TOPICS[next].key}`)?.focus();
                }
              }}
            >
              {item.title}
            </button>
          );
        })}
      </div>

      <div
        id={`${base}-panel`}
        role="tabpanel"
        aria-labelledby={`${base}-tab-${topic.key}`}
        key={topic.key}
        className={`tone-${topic.tone} guide-panel step-in mt-5 grid gap-6 rounded-[1.75rem] p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-10`}
      >
        <div className="space-y-4">
          <h3 className="text-2xl font-semibold">{topic.title}</h3>
          <p className="text-lg text-ink">{topic.like}</p>
          <p className="text-ink-2">{topic.why}</p>
          <Limits needs={needs} keys={topic.criteria} />
        </div>
        <div className="guide-picture grid place-items-center rounded-3xl p-4 sm:p-6">
          <Picture />
        </div>
      </div>
    </div>
  );
}

/** The engine's own limits for this part, per need, as short words. */
function Limits({ needs, keys }: { needs: Methodology["needs"]; keys: string[] }) {
  if (keys.length === 0) return null;
  return (
    <div className="space-y-3 pt-2">
      {keys.map((key) => {
        const label = needs[0]?.criteria.find((criterion) => criterion.key === key)?.label ?? key;
        return (
          <div key={key}>
            <p className="mb-2 text-sm font-semibold text-ink">{keys.length > 1 ? `Batas ${label.toLowerCase()} yang kami pakai` : "Batas yang kami pakai"}</p>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface text-sm">
              {needs.map(({ need, criteria }) => {
                const criterion = criteria.find((item) => item.key === key);
                return (
                  <li key={need.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-2.5">
                    <span className="truncate text-ink">{need.short_name}</span>
                    {criterion?.assessed ? (
                      <span className="text-right text-ink-2">
                        <span className="sr-only">minimal </span>
                        {criterion.minimum_text ?? "-"}
                        <span aria-hidden="true" className="mx-1.5 text-ink-3">→</span>
                        <span className="sr-only">, aman </span>
                        <span className="font-semibold text-ink">{criterion.comfortable_text ?? "-"}</span>
                      </span>
                    ) : (
                      <span className="text-right text-ink-3">nggak dinilai</span>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="mt-1.5 text-xs text-ink-3">Kiri batas minimal, kanan (tebal) sudah aman.</p>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Pictures: ideas drawn, not measurements ---------- */

function Caption({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-center text-xs text-ink-3">{children}</p>;
}

function CpuPicture() {
  return (
    <figure className="w-full max-w-sm">
      <div className="flex items-end justify-center gap-3">
        {[1, 2, 3, 4, 5].map((tier) => (
          <div key={tier} className="flex flex-col items-center gap-2">
            <div className="guide-bar w-9 rounded-xl" style={{ height: `${tier * 26}px`, animationDelay: `${tier * 90}ms` }} />
            <span className="text-xs font-semibold text-ink-2">{tier}</span>
          </div>
        ))}
      </div>
      <Caption>Prosesor kami bagi jadi level 1 sampai 5. Makin tinggi, makin kencang.</Caption>
    </figure>
  );
}

function RamPicture() {
  const desk = (slots: number, filled: number, label: string) => (
    <div className="flex flex-col items-center gap-2">
      <div className="grid gap-1.5 rounded-2xl border border-line bg-surface p-2.5" style={{ gridTemplateColumns: `repeat(${slots / 2}, 1.6rem)` }}>
        {Array.from({ length: slots }, (_, i) => (
          <span key={i} className={i < filled ? "guide-window h-6 rounded-md" : "h-6 rounded-md bg-surface-2"} style={{ animationDelay: `${i * 70}ms` }} />
        ))}
      </div>
      <span className="text-sm font-semibold text-ink">{label}</span>
    </div>
  );
  return (
    <figure className="w-full">
      <div className="flex flex-wrap items-end justify-center gap-6">
        {desk(8, 8, "8 GB")}
        {desk(16, 8, "16 GB")}
      </div>
      <Caption>Kerjaan yang sama: di 8 GB sudah penuh, di 16 GB masih lega. Cuma ilustrasi.</Caption>
    </figure>
  );
}

function StoragePicture() {
  return (
    <figure className="w-full max-w-sm space-y-4">
      {[
        { label: "SSD", className: "guide-race guide-race-fast" },
        { label: "HDD", className: "guide-race guide-race-slow" },
      ].map((lane) => (
        <div key={lane.label}>
          <div className="mb-1 flex justify-between text-sm font-semibold text-ink">
            <span>{lane.label}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-surface-2">
            <div className={`h-full rounded-full ${lane.className}`} />
          </div>
        </div>
      ))}
      <div className="flex items-end justify-center gap-3 pt-2">
        {[
          { size: "256 GB", h: 36 },
          { size: "512 GB", h: 54 },
          { size: "1 TB", h: 80 },
        ].map((box) => (
          <div key={box.size} className="flex flex-col items-center gap-1.5">
            <div className="guide-box w-14 rounded-xl" style={{ height: box.h }} />
            <span className="text-xs font-semibold text-ink-2">{box.size}</span>
          </div>
        ))}
      </div>
      <Caption>Atas: kecepatan buka file (ilustrasi). Bawah: kapasitas.</Caption>
    </figure>
  );
}

function GpuPicture() {
  return (
    <figure className="w-full max-w-sm">
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-surface p-4">
          <div className="relative grid size-20 place-items-center rounded-2xl bg-surface-2">
            <span className="text-sm font-semibold text-ink">CPU</span>
            <span className="absolute -bottom-1 -right-1 rounded-full bg-surface px-2 py-0.5 text-[0.65rem] font-semibold text-ink-2 ring-1 ring-line">+ GPU</span>
          </div>
          <span className="text-sm font-semibold text-ink">Integrated</span>
          <span className="text-center text-xs text-ink-2">Satu chip buat semua</span>
        </div>
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-surface p-4">
          <div className="flex items-center gap-1.5">
            <span className="grid size-12 place-items-center rounded-xl bg-surface-2">
              <span className="text-xs font-semibold text-ink">CPU</span>
            </span>
            <span className="tone-chip grid size-14 place-items-center rounded-xl">
              <span className="text-sm font-semibold">GPU</span>
            </span>
          </div>
          <span className="text-sm font-semibold text-ink">Dedicated</span>
          <span className="text-center text-xs text-ink-2">Punya chip sendiri</span>
        </div>
      </div>
      <Caption>Game 3D dan render butuh yang dedicated. Kuliah, kantor, dan coding umumnya cukup yang integrated.</Caption>
    </figure>
  );
}

function DisplayPicture() {
  return (
    <figure className="w-full max-w-sm space-y-5">
      {[
        { hz: "60 Hz", className: "guide-ball guide-ball-choppy" },
        { hz: "120 Hz ke atas", className: "guide-ball guide-ball-smooth" },
      ].map((lane) => (
        <div key={lane.hz}>
          <p className="mb-1 text-sm font-semibold text-ink">{lane.hz}</p>
          <div className="relative h-10 overflow-hidden rounded-2xl border border-line bg-surface">
            <span className={lane.className} />
          </div>
        </div>
      ))}
      <Caption>Refresh rate: berapa kali gambar diganti tiap detik. Makin tinggi, gerakan makin mulus.</Caption>
    </figure>
  );
}

function CarryPicture() {
  return (
    <figure className="w-full max-w-sm">
      <div className="flex items-center justify-center gap-6">
        <span className="tone-chip grid size-24 place-items-center rounded-3xl">
          <span className="text-3xl font-semibold">Wh</span>
        </span>
        <span className="tone-chip grid size-24 place-items-center rounded-3xl">
          <span className="text-3xl font-semibold">kg</span>
        </span>
      </div>
      <Caption>Baterai dalam Wh, berat dalam kg. Belum ikut dinilai. Lihat bagian Yang belum kami hitung di bawah.</Caption>
    </figure>
  );
}
