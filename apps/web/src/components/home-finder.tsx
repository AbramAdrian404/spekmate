"use client";

import { ChevronDown } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { useState } from "react";
import { formatRupiahCompact } from "@/lib/format";
import { answerFor, DEFAULT_BUDGET, DEFAULT_NEED, firstBudgetWith, HOME_BUDGETS, HOME_CONDITION, type HomeAnswers, type HomeLaptop } from "@/lib/home-answers";
import type { NeedInfo } from "@/lib/types";
import { ModelPhoto } from "./model-photo";
import { PlainCatch, PlainVerdict } from "./plain-verdict";

const inWords = (budget: number) => `Rp${budget / 1_000_000} juta`;
const hrefOf = (laptop: HomeLaptop) => `/laptop/${encodeURIComponent(laptop.modelId)}#${encodeURIComponent(laptop.variantId)}`;

/** A word in the question that can be changed. The chosen text sets the width; the real select lies invisibly on top. */
function Blank<T extends string | number>({ label, name, value, options, onChange }: { label: string; name: string; value: T; options: { value: T; text: string }[]; onChange: (value: string) => void }) {
  return (
    <span className="blank">
      <span aria-hidden="true">{options.find((option) => option.value === value)?.text}</span>
      <ChevronDown aria-hidden="true" strokeWidth={2.5} />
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

/**
 * The home page's opening: one question with two blanks, and the best laptop for it with its good and weak parts marked. It is a real
 * GET form, so without JavaScript the button still takes both choices to /konsultasi, where the reasons are.
 */
export function HomeFinder({ needs, answers }: { needs: Pick<NeedInfo, "id" | "name">[]; answers: HomeAnswers }) {
  const [need, setNeed] = useState(needs.some((item) => item.id === DEFAULT_NEED) ? DEFAULT_NEED : needs[0].id);
  const [budget, setBudget] = useState<number>(DEFAULT_BUDGET);
  const found = answerFor(answers, need, budget);
  const needName = (needs.find((item) => item.id === need)?.name ?? "").toLowerCase();
  const enough = found?.length === 0 ? firstBudgetWith(answers, need) : null;
  const [lead, ...others] = found ?? [];

  return (
    <Form action="/konsultasi#hasil" aria-label="Cari laptop">
      <h1 className="home-ask">
        <span className="sr-only">
          Laptop buat {needName} maksimal {inWords(budget)}
        </span>
        {/* The line above says it once for screen readers; the two blanks below are its controls. */}
        <span aria-hidden="true">Laptop buat </span>
        <Blank label="Untuk apa laptopnya?" name="kebutuhan" value={need} options={needs.map((item) => ({ value: item.id, text: item.name.toLowerCase() }))} onChange={setNeed} />{" "}
        <span className="whitespace-nowrap">
          <span aria-hidden="true">maksimal </span>
          <Blank label="Anggaran maksimal" name="anggaran" value={budget} options={HOME_BUDGETS.map((amount) => ({ value: amount as number, text: inWords(amount) }))} onChange={(value) => setBudget(Number(value))} />
        </span>
      </h1>
      <input type="hidden" name="kondisi" value={HOME_CONDITION} />

      <p role="status" className="sr-only">
        {lead ? `${found?.length} laptop baru buat ${needName}, maksimal ${inWords(budget)}.` : null}
      </p>

      {lead ? (
        <>
          <article key={`${need}-${budget}`} className="group relative mt-8 grid items-center gap-x-14 gap-y-6 lg:mt-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <ModelPhoto image={lead.image} fallbackAlt="" plate={false} priority className="aspect-[4/3]" sizes="(min-width: 1024px) 55vw, 100vw" />
            <div>
              <h2 className="text-3xl font-bold sm:text-5xl">
                <Link href={hrefOf(lead)} className="text-ink no-underline after:absolute after:inset-0 group-hover:underline">
                  {lead.name}
                </Link>
              </h2>
              <p className="mt-2 text-ink-2 sm:text-lg">{lead.specs}</p>
              <p className="price mt-4 text-3xl sm:text-4xl">{formatRupiahCompact(lead.price)}</p>
              <PlainVerdict need={needName} notes={lead.notes} className="mt-6 text-xl leading-relaxed sm:text-2xl sm:leading-relaxed" />
            </div>
          </article>
          {others.length > 0 ? (
            <ul className="mt-16 grid grid-cols-2 gap-x-6 gap-y-12 sm:mt-24 lg:grid-cols-3 lg:gap-x-12">
              {others.map((laptop, index) => (
                <li key={laptop.variantId} className={index === 2 ? "group relative max-lg:hidden" : "group relative"}>
                  <ModelPhoto image={laptop.image} fallbackAlt="" plate={false} className="aspect-[4/3]" sizes="(min-width: 1024px) 30vw, 50vw" />
                  <h2 className="mt-4 text-lg font-bold leading-snug sm:text-2xl">
                    <Link href={hrefOf(laptop)} className="text-ink no-underline after:absolute after:inset-0 group-hover:underline">
                      {laptop.name}
                    </Link>
                  </h2>
                  <p className="price mt-1 sm:text-xl">{formatRupiahCompact(laptop.price)}</p>
                  <PlainCatch notes={laptop.notes} className="mt-2 text-ink-2 sm:text-lg" />
                </li>
              ))}
            </ul>
          ) : null}
        </>
      ) : (
        <div className="max-w-2xl space-y-4 py-16 text-lg text-ink-2">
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

      <button type="submit" className="btn btn-primary mt-12">
        Lihat semua hasilnya
      </button>
    </Form>
  );
}
