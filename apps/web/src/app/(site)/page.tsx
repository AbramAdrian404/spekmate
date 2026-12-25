import Link from "next/link";
import { BrandGrid } from "@/components/brand-grid";
import { HeroSearch } from "@/components/hero-search";
import { HeroCarousel } from "@/components/hero-carousel";
import { HowItWorks } from "@/components/how-it-works";
import { NeedTiles } from "@/components/need-tiles";
import { QuickConsult } from "@/components/quick-consult";
import { ResultPreview } from "@/components/result-preview";
import { getMeta, getModels, getNeeds, getRecommendationsCached } from "@/lib/api";
import { brandsFrom } from "@/lib/brands";
import { needCoverage } from "@/lib/catalog-browse";
import { formatDateLong } from "@/lib/format";
import { heroSampleRequests, homeSampleRequest, pickHeroSlides } from "@/lib/home-sample";

export default async function HomePage() {
  // No try/catch on purpose: if the API is down, this page keeps serving its last good copy instead of caching an error.
  const [needs, meta, models] = await Promise.all([getNeeds(), getMeta(), getModels()]);
  const checked = formatDateLong(meta.data_last_checked);
  const brands = brandsFrom(models.items);

  // A real consultation on the real database, for the hero and the preview. Nothing in either is written by hand.
  const sampleRequest = homeSampleRequest(needs);
  const sample = sampleRequest ? await getRecommendationsCached(sampleRequest) : null;
  const sampleResults = sample?.results ?? [];
  const sampleNeed = sampleRequest ? (needs.find((need) => need.id === sampleRequest.needs[0]) ?? null) : null;
  // The hero carousel: one real recommendation per need, each a different laptop.
  const heroAsks = heroSampleRequests(needs);
  const heroAnswers = await Promise.all(heroAsks.map(({ request }) => getRecommendationsCached(request).catch(() => null)));
  const heroSlides = pickHeroSlides(heroAsks.map(({ need }, i) => ({ need, results: heroAnswers[i]?.results ?? [] })));

  return (
    <>
      <section id="mulai" className="scroll-mt-16">
        <div className="container-page grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <h1 className="section-title">Mau beli laptop buat apa?</h1>
            <p className="mt-3 max-w-xl text-lg text-ink-2">
              Centang kebutuhannya dan isi anggaran. Nanti muncul laptop yang cocok, harganya, dan bagian mana yang kurang.
            </p>
            <div className="mt-7">
              <QuickConsult needs={needs} />
            </div>
          </div>
          <HeroCarousel slides={heroSlides} />
        </div>
      </section>

      {sampleNeed && sampleResults.length > 0 ? (
        <ResultPreview
          results={sampleResults}
          needName={sampleNeed.name}
          budget={sampleRequest!.budget_max}
          condition={sampleRequest!.condition}
          checked={sample?.data_last_checked ?? null}
        />
      ) : null}

      <HowItWorks />

      <section id="kebutuhan" aria-labelledby="kebutuhan-judul" className="py-10 sm:py-14">
        <div className="container-page">
          <h2 id="kebutuhan-judul" className="section-title">
            Jumlah laptop yang cocok
          </h2>
          <p className="section-lead">Klik untuk melihat daftarnya.</p>
          <div className="mt-5">
            <NeedTiles needs={needs} coverage={needCoverage(models.items, needs.map((need) => need.id))} />
          </div>
        </div>
      </section>

      {brands.length > 0 ? (
        <section id="merek" aria-labelledby="merek-judul" className="py-10 sm:py-14">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
              <h2 id="merek-judul" className="section-title">
                Sudah ada incaran?
              </h2>
              <div className="w-full max-w-md">
                <HeroSearch />
              </div>
            </div>
            <div className="mt-6">
              <BrandGrid brands={brands} />
            </div>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="data-judul" className="pt-10 pb-16 sm:pt-14 sm:pb-20">
        <div className="container-page">
          <h2 id="data-judul" className="section-title">
            Soal datanya
          </h2>
          <div className="measure mt-3 space-y-3 text-ink-2">
            <p>
              Isinya {meta.counts.models} model dari {brands.length} merek. Laptop di luar itu tidak ikut dibandingkan.
            </p>
            <p>
              Harganya diambil dari toko dan marketplace{checked ? <>, terakhir dicek {checked}</> : null}. Tanggal dan sumbernya ada di halaman tiap laptop. Kalau
              suatu data belum ketemu, kami tulis belum diketahui.
            </p>
            <p>
              Aturan penilaiannya bisa dibaca di <Link href="/cara-menilai">Cara menilai</Link>. Panduan memeriksa laptop bekas belum ada.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
