import Link from "next/link";
import { BrandGrid } from "@/components/brand-grid";
import { HomeFinder } from "@/components/home-finder";
import { ModelPhoto } from "@/components/model-photo";
import { getMeta, getModels, getNeeds, getRecommendationsCached } from "@/lib/api";
import { brandsFrom } from "@/lib/brands";
import { needCoverage } from "@/lib/catalog-browse";
import { formatDate } from "@/lib/format";
import { photoFrame } from "@/lib/photo-frame";
import { answerFor, collectAnswers, DEFAULT_BUDGET, DEFAULT_NEED, HOME_BUDGETS, homeQuestions } from "@/lib/home-answers";

/** Only clean product photos are used large (see photo-frame.ts). These are clean, but still not fit for it: laptops whose only official photo does not work large: an idol-group ad on the screen, or a file just 300 pixels wide. */
const NOT_FOR_LARGE = new Set(["axioo-hype-5-amd-x3-1", "infinix-xbook-15", "infinix-xbook-b14", "infinix-xbook-14-neo"]);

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

  // One laptop per need for the pictures: the engine's best with a clean photo, preferably one not shown higher up.
  const above = answerFor(answers, DEFAULT_NEED, DEFAULT_BUDGET)?.map((item) => item.modelId) ?? [];
  const used = new Set<string>();
  const pictures = needs.map((need) => {
    const clean = [...HOME_BUDGETS]
      .reverse()
      .flatMap((budget) => answerFor(answers, need.id, budget) ?? [])
      .filter((item) => item.image && photoFrame(item.image.url) && !NOT_FOR_LARGE.has(item.modelId) && !used.has(item.modelId));
    const laptop = clean.find((item) => !above.includes(item.modelId)) ?? clean.find((item) => item.modelId !== above[0]) ?? clean[0];
    if (laptop) used.add(laptop.modelId);
    return { need, laptop, count: coverage.find((entry) => entry.needId === need.id)?.count ?? 0 };
  });

  return (
    <div className="container-page space-y-24 pb-24 pt-8 sm:space-y-36 sm:pt-12">
      {needs.length > 0 ? <HomeFinder needs={needs.map(({ id, name }) => ({ id, name }))} answers={answers} /> : null}

      <section aria-label="Menurut kebutuhan">
        <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-6 sm:gap-y-20">
          {pictures.map(({ need, laptop, count }, index) => (
            <li key={need.id} className={index < 2 ? "group relative sm:col-span-3" : "group relative sm:col-span-2"}>
              <ModelPhoto image={laptop?.image} fallbackAlt="" plate={false} className="aspect-[4/3]" sizes={index < 2 ? "(min-width: 640px) 48vw, 100vw" : "(min-width: 640px) 32vw, 100vw"} />
              <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
                <Link href={`/laptop?kebutuhan=${encodeURIComponent(need.id)}`} className="text-ink no-underline after:absolute after:inset-0 group-hover:underline">
                  {need.name}
                </Link>
              </h2>
              <p className="text-ink-2">{count} laptop di daftar</p>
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
