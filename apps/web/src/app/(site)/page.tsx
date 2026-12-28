import Link from "next/link";
import { BrandGrid } from "@/components/brand-grid";
import { HomeFinder } from "@/components/home-finder";
import { ModelPhoto } from "@/components/model-photo";
import { getMeta, getModels, getNeeds, getRecommendationsCached } from "@/lib/api";
import { brandsFrom } from "@/lib/brands";
import { needCoverage } from "@/lib/catalog-browse";
import { formatDate, formatRupiahCompact } from "@/lib/format";
import { answerFor, collectAnswers, DEFAULT_BUDGET, DEFAULT_NEED, HOME_BUDGETS, homeQuestions } from "@/lib/home-answers";

export default async function HomePage() {
  // No try/catch on purpose: if the API is down, this page keeps serving its last good copy instead of caching an error.
  const [needs, meta, models] = await Promise.all([getNeeds(), getMeta(), getModels()]);
  const answers = collectAnswers(
    await Promise.all(
      homeQuestions(needs).map(async ({ key, request }) => ({
        key,
        results: await getRecommendationsCached(request)
          .then((response) => response.results)
          .catch(() => null),
      })),
    ),
  );
  const brands = brandsFrom(models.items);
  const coverage = needCoverage(models.items, needs.map((need) => need.id));

  // One laptop per need for the pictures: the engine's best, skipping those already shown above it.
  const shown = new Set(answerFor(answers, DEFAULT_NEED, DEFAULT_BUDGET)?.map((item) => item.modelId));
  const pictures = needs.map((need) => {
    const best = [...HOME_BUDGETS].reverse().flatMap((budget) => answerFor(answers, need.id, budget) ?? []);
    const laptop = best.find((item) => item.image && !shown.has(item.modelId)) ?? best[0];
    if (laptop) shown.add(laptop.modelId);
    return { need, laptop, count: coverage.find((entry) => entry.needId === need.id)?.count ?? 0 };
  });

  return (
    <div className="container-page space-y-24 pb-24 pt-10 sm:space-y-36 sm:pt-14">
      {needs.length > 0 ? <HomeFinder needs={needs.map(({ id, name }) => ({ id, name }))} answers={answers} /> : null}

      <section aria-label="Menurut kebutuhan">
        <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-6 sm:gap-y-20">
          {pictures.map(({ need, laptop, count }, index) => (
            <li key={need.id} className={index < 2 ? "group relative sm:col-span-3" : "group relative sm:col-span-2"}>
              <ModelPhoto image={laptop?.image} fallbackAlt="" plate={false} className="aspect-[4/3]" sizes={index < 2 ? "(min-width: 640px) 48vw, 100vw" : "(min-width: 640px) 32vw, 100vw"} />
              <h2 className="mt-4 text-xl font-semibold sm:text-2xl">
                <Link href={`/laptop?kebutuhan=${encodeURIComponent(need.id)}`} className="text-ink no-underline after:absolute after:inset-0 group-hover:underline">
                  {need.name}
                </Link>
              </h2>
              <p className="text-ink-2">{count} laptop</p>
              {laptop ? (
                <p className="mt-1 text-sm text-ink-3">
                  Di foto: {laptop.name}, {formatRupiahCompact(laptop.price)}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      {brands.length > 0 ? (
        <section aria-label="Merek">
          <BrandGrid brands={brands} />
        </section>
      ) : null}

      <p className="text-ink-2">
        {meta.counts.models} laptop, harga terakhir dicek {formatDate(meta.data_last_checked)}. <Link href="/cara-menilai">Cara kami menilai</Link>
      </p>
    </div>
  );
}
