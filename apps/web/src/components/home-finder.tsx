"use client";

import Form from "next/form";
import Link from "next/link";
import { useState } from "react";
import { formatRupiahCompact } from "@/lib/format";
import { answerFor, DEFAULT_BUDGET, DEFAULT_NEED, firstBudgetWith, HOME_BUDGETS, HOME_CONDITION, type HomeAnswers, type HomeLaptop } from "@/lib/home-answers";
import type { NeedInfo } from "@/lib/types";
import { ModelPhoto } from "./model-photo";

const inWords = (budget: number) => `Rp${budget / 1_000_000} juta`;
const hrefOf = (laptop: HomeLaptop) => `/laptop/${encodeURIComponent(laptop.modelId)}#${encodeURIComponent(laptop.variantId)}`;

/** Only said when it is not a plain "Cocok", because then the buyer should know before clicking. */
function Reservation({ laptop }: { laptop: HomeLaptop }) {
  return laptop.verdict === "cocok" ? null : <p className="text-ink-3">{laptop.verdictLabel}</p>;
}

/**
 * The home page's opening: two questions, and the best laptop for the answer as large as the page allows. It is a real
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
      <div className="flex flex-col items-start gap-x-10 gap-y-5 lg:flex-row lg:items-end lg:justify-between">
        <h1 className="page-title">Cari laptop</h1>
        <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
          <label className="pick">
            <span>Buat</span>
            <select aria-label="Untuk apa laptopnya?" name="kebutuhan" value={need} onChange={(event) => setNeed(event.target.value)}>
              {needs.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="pick">
            <span>Maksimal</span>
            <select aria-label="Anggaran maksimal" name="anggaran" value={budget} onChange={(event) => setBudget(Number(event.target.value))}>
              {HOME_BUDGETS.map((amount) => (
                <option key={amount} value={amount}>
                  {inWords(amount)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <input type="hidden" name="kondisi" value={HOME_CONDITION} />

      <p role="status" className="sr-only">
        {lead ? `${found?.length} laptop baru buat ${needName}, maksimal ${inWords(budget)}.` : null}
      </p>

      {lead ? (
        <>
          <article className="group relative mt-6">
            <ModelPhoto key={lead.variantId} image={lead.image} fallbackAlt="" plate={false} priority className="aspect-[4/3] max-h-[44rem] w-full sm:aspect-[16/9]" sizes="100vw" />
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-1">
              <h2 className="text-2xl font-semibold sm:text-3xl">
                <Link href={hrefOf(lead)} className="text-ink no-underline after:absolute after:inset-0 group-hover:underline">
                  {lead.name}
                </Link>
              </h2>
              <p className="price text-2xl sm:text-3xl">{formatRupiahCompact(lead.price)}</p>
            </div>
            <p className="mt-1 text-ink-2">{lead.specs}</p>
            <Reservation laptop={lead} />
          </article>
          {others.length > 0 ? (
            <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 sm:mt-20 lg:grid-cols-3">
              {others.map((laptop, index) => (
                <li key={laptop.variantId} className={index === 2 ? "group relative max-lg:hidden" : "group relative"}>
                  <ModelPhoto image={laptop.image} fallbackAlt="" plate={false} className="aspect-[4/3]" sizes="(min-width: 1024px) 30vw, 50vw" />
                  <h2 className="mt-3 font-semibold leading-snug sm:text-lg">
                    <Link href={hrefOf(laptop)} className="text-ink no-underline after:absolute after:inset-0 group-hover:underline">
                      {laptop.name}
                    </Link>
                  </h2>
                  <p className="price mt-0.5">{formatRupiahCompact(laptop.price)}</p>
                  <Reservation laptop={laptop} />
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

      <button type="submit" className="btn btn-primary mt-10">
        Lihat semua hasil dan alasannya
      </button>
    </Form>
  );
}
