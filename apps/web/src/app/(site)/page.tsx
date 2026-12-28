import Link from "next/link";
import { BrandGrid } from "@/components/brand-grid";
import { HomeFinder } from "@/components/home-finder";
import { getMeta, getModels, getNeeds, getRecommendationsCached } from "@/lib/api";
import { brandsFrom } from "@/lib/brands";
import { needCoverage } from "@/lib/catalog-browse";
import { formatDate } from "@/lib/format";
import { collectAnswers, homeQuestions } from "@/lib/home-answers";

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

  return (
    <>
      {needs.length > 0 ? (
        <section aria-label="Cari laptop" className="bg-accent-soft">
          <div className="container-page pb-10 pt-10 sm:pb-12 sm:pt-14">
            <HomeFinder needs={needs.map(({ id, name }) => ({ id, name }))} answers={answers} checked={formatDate(meta.data_last_checked)} />
          </div>
        </section>
      ) : null}
      <div className="container-page space-y-20 py-16 sm:space-y-28 sm:py-24">

      <section aria-labelledby="kebutuhan" className="grid gap-x-14 gap-y-6 lg:grid-cols-[1fr_2fr]">
        <div>
          <h2 id="kebutuhan" className="text-2xl font-semibold sm:text-3xl">
            Yang cocok buat…
          </h2>
          <p className="mt-2 text-ink-2">Dari {meta.counts.models} laptop di daftar.</p>
        </div>
        <ul>
          {needs.map((need) => (
            <li key={need.id} className="border-b border-line first:border-t">
              <Link href={`/laptop?kebutuhan=${encodeURIComponent(need.id)}`} className="group flex items-baseline justify-between gap-6 py-4 text-ink no-underline">
                <span className="text-2xl font-semibold tracking-[-0.02em] group-hover:text-accent sm:text-4xl">{need.name}</span>
                <span className="shrink-0 text-ink-2 tabular">{coverage.find((entry) => entry.needId === need.id)?.count ?? 0} laptop</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {brands.length > 0 ? (
        <section aria-labelledby="merek">
          <h2 id="merek" className="text-2xl font-semibold sm:text-3xl">
            Merek
          </h2>
          <BrandGrid brands={brands} />
        </section>
      ) : null}

      <section aria-labelledby="penilaian" className="grid gap-x-14 gap-y-6 lg:grid-cols-[1fr_2fr]">
        <h2 id="penilaian" className="text-2xl font-semibold sm:text-3xl">
          Cocoknya dari mana?
        </h2>
        <div className="measure space-y-4 text-lg text-ink-2">
          <p>
            Prosesor, kartu grafis, RAM, penyimpanan, dan layar tiap laptop dibandingkan dengan batas untuk tiap kebutuhan. Yang kurang ditulis kurang, dan
            alasannya ada di halaman laptopnya. <Link href="/cara-menilai">Lihat batasnya</Link>
          </p>
          <p>
            Harganya dari toko dan marketplace, dengan tanggal cek. Laptop di luar daftar ini tidak ikut dibandingkan. <Link href="/harga">Lihat harga menurut budget</Link>
          </p>
        </div>
      </section>
      </div>
    </>
  );
}
