"use client";

import { ChevronDown } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { useState } from "react";
import { formatRupiahCompact } from "@/lib/format";
import { answerFor, firstBudgetWith, HOME_BUDGETS, HOME_CONDITION, type HomeAnswers, type HomeLaptop } from "@/lib/home-answers";
import type { NeedInfo } from "@/lib/types";
import { ModelPhoto } from "./model-photo";
import { VerdictBadge } from "./verdict-badge";

const DEFAULT_BUDGET = 10_000_000;
const DEFAULT_NEED = "kuliah-dan-kantor";

const inWords = (budget: number) => `Rp${budget / 1_000_000} juta`;
const hrefOf = (laptop: HomeLaptop) => `/laptop/${encodeURIComponent(laptop.modelId)}#${encodeURIComponent(laptop.variantId)}`;

function Blank<T extends string | number>({ label, name, value, options, onChange }: { label: string; name: string; value: T; options: { value: T; text: string }[]; onChange: (value: string) => void }) {
  return (
    <span className="blank">
      <span aria-hidden="true">{options.find((option) => option.value === value)?.text}</span>
      <ChevronDown aria-hidden="true" strokeWidth={3} />
      <select aria-label={label} name={name} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.text}
          </option>
        ))}
      </select>
    </span>
  );
}

/** Only said when it is not a plain "Cocok", because then the buyer should know before clicking. */
function Reservation({ laptop }: { laptop: HomeLaptop }) {
  return laptop.verdict === "cocok" ? null : <VerdictBadge verdict={laptop.verdict} label={laptop.verdictLabel} size="sm" />;
}

function Lead({ laptop }: { laptop: HomeLaptop }) {
  return (
    <article className="group relative">
      <ModelPhoto key={laptop.variantId} image={laptop.image} fallbackAlt="" plate={false} priority className="aspect-[16/10]" sizes="(min-width: 1024px) 50rem, 100vw" />
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-2xl font-semibold sm:text-3xl">
          <Link href={hrefOf(laptop)} className="text-ink no-underline after:absolute after:inset-0 group-hover:underline">
            {laptop.name}
          </Link>
        </h2>
        <p className="price text-3xl sm:text-4xl">{formatRupiahCompact(laptop.price)}</p>
      </div>
      <p className="mt-1 text-lg text-ink-2">{laptop.specs}</p>
      <Reservation laptop={laptop} />
    </article>
  );
}

function Runner({ laptop }: { laptop: HomeLaptop }) {
  return (
    <li className="group relative grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-4 border-t border-ink/15 py-5 first:border-t-0 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
      <ModelPhoto key={laptop.variantId} image={laptop.image} fallbackAlt="" plate={false} className="aspect-[4/3]" sizes="11rem" />
      <div>
        <h2 className="text-lg font-semibold leading-snug">
          <Link href={hrefOf(laptop)} className="text-ink no-underline after:absolute after:inset-0 group-hover:underline">
            {laptop.name}
          </Link>
        </h2>
        <p className="mt-0.5 text-ink-2">{laptop.specs}</p>
        <p className="price mt-1.5 text-2xl">{formatRupiahCompact(laptop.price)}</p>
        <Reservation laptop={laptop} />
      </div>
    </li>
  );
}

/**
 * The home page's opening: a sentence with two blanks, and its answer underneath. It is a real GET form, so without
 * JavaScript the button still takes the chosen words to /konsultasi, where the reasons are.
 */
export function HomeFinder({ needs, answers, checked }: { needs: Pick<NeedInfo, "id" | "name">[]; answers: HomeAnswers; checked: string | null }) {
  const [need, setNeed] = useState(needs.some((item) => item.id === DEFAULT_NEED) ? DEFAULT_NEED : needs[0].id);
  const [budget, setBudget] = useState<number>(DEFAULT_BUDGET);
  const found = answerFor(answers, need, budget);
  const needName = (needs.find((item) => item.id === need)?.name ?? "").toLowerCase();
  const enough = found?.length === 0 ? firstBudgetWith(answers, need) : null;

  return (
    <Form action="/konsultasi#hasil" aria-label="Cari laptop">
      <h1 className="home-sentence">
        <span className="sr-only">
          Cari laptop buat {needName} maksimal {inWords(budget)}
        </span>
        {/* The heading above says the sentence once for screen readers; the blanks below are its controls. */}
        <span aria-hidden="true">Cari laptop buat </span>
        <Blank label="Untuk apa laptopnya?" name="kebutuhan" value={need} options={needs.map((item) => ({ value: item.id, text: item.name.toLowerCase() }))} onChange={setNeed} />
        {" "}
        <span className="whitespace-nowrap">
          <span aria-hidden="true">maksimal </span>
          <Blank label="Anggaran maksimal" name="anggaran" value={budget} options={HOME_BUDGETS.map((amount) => ({ value: amount as number, text: inWords(amount) }))} onChange={(value) => setBudget(Number(value))} />
        </span>
      </h1>
      <input type="hidden" name="kondisi" value={HOME_CONDITION} />

      <div className="mt-6 sm:mt-8">
        {found && found.length > 0 ? (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14">
            <Lead laptop={found[0]} />
            {found.length > 1 ? (
              <ul className="lg:self-center">
                {found.slice(1).map((laptop) => (
                  <Runner key={laptop.variantId} laptop={laptop} />
                ))}
              </ul>
            ) : null}
          </div>
        ) : (
          <div className="max-w-2xl space-y-4 text-xl text-ink-2">
            <p>
              {found
                ? `Belum ada laptop baru di daftar kami yang cukup buat ${needName} dengan ${inWords(budget)}.`
                : "Hasilnya belum bisa dimuat. Tekan tombol di bawah untuk mencarinya langsung."}
            </p>
            {enough ? (
              <button type="button" className="btn btn-secondary" onClick={() => setBudget(enough)}>
                Coba {inWords(enough)}
              </button>
            ) : null}
          </div>
        )}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <p role="status" className="text-ink-2">
          {found && found.length > 0 ? `${found.length} laptop baru buat ${needName}, urut dari yang paling pas.` : null}
          {checked ? ` Harga terakhir dicek ${checked}.` : null}
        </p>
        <button type="submit" className="btn btn-primary">
          Lihat alasannya
        </button>
      </div>
    </Form>
  );
}
