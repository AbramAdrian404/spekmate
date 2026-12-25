import { BrandsIcon as Store, CpuIcon as Cpu, LaptopIcon as Laptop, TagIcon as Tags } from "@/components/icons/spek-icons";
import Link from "next/link";
import type { CSSProperties } from "react";
import { BrandGrid } from "@/components/brand-grid";
import { HeroSearch } from "@/components/hero-search";
import { HeroCarousel } from "@/components/hero-carousel";
import { HowItWorks } from "@/components/how-it-works";
import { NeedTiles } from "@/components/need-tiles";
import { QuickConsult } from "@/components/quick-consult";
import { ResultPreview } from "@/components/result-preview";
import { StatTiles } from "@/components/stat-tiles";
import { getMeta, getModels, getNeeds, getRecommendationsCached } from "@/lib/api";
import { brandsFrom } from "@/lib/brands";
import { needCoverage } from "@/lib/catalog-browse";
import { formatDate, formatDateLong } from "@/lib/format";
import { searchEntries } from "@/lib/laptop-search";
import { heroSampleRequests, homeSampleRequest, pickHeroSlides } from "@/lib/home-sample";

export default async function HomePage() {
  // No try/catch on purpose: if the API is down, this page keeps serving its last good copy instead of caching an error.
  const [needs, meta, models] = await Promise.all([getNeeds(), getMeta(), getModels()]);
  const checked = formatDateLong(meta.data_last_checked);
  const checkedShort = formatDate(meta.data_last_checked);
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
  const rise = (ms: number) => ({ "--rise-delay": `${ms}ms` }) as CSSProperties;

  return (
    <>
      <section className="ambient hero-backdrop overflow-hidden">
        <div className="container-page pt-14 text-center sm:pt-20">
          <h1
            className="rise-in mx-auto max-w-4xl text-5xl font-semibold leading-[1.04] sm:text-6xl lg:text-7xl"
            style={{ ...rise(0), letterSpacing: "-0.025em" }}
          >
            Mau beli laptop buat apa?
          </h1>
          <p className="rise-in mx-auto mt-6 max-w-2xl text-xl text-ink-3 sm:text-2xl" style={{ ...rise(100), lineHeight: 1.4 }}>
            Pilih kebutuhan dan isi anggaran. Nanti muncul laptop yang cocok, harganya, dan bagian mana yang kurang.
          </p>

          <div className="rise-in relative z-10 mt-9" style={rise(200)}>
            <HeroSearch entries={searchEntries(models.items)} />
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/konsultasi" className="btn btn-primary btn-lg">
                Temukan laptop
              </Link>
              <Link href="/laptop" className="btn btn-secondary btn-lg">
                Lihat daftar laptop
              </Link>
            </div>
            <p className="mt-5 text-sm text-ink-3">
              Ada {meta.counts.models} model dan {meta.counts.variants} konfigurasi
              {checkedShort ? `. Harga terakhir dicek ${checkedShort}` : null}.
            </p>
          </div>

          <HeroCarousel slides={heroSlides} />
        </div>
      </section>

      <section id="kebutuhan" aria-labelledby="kebutuhan-judul" className="py-16 sm:py-24">
        <div className="container-page">
          <h2 id="kebutuhan-judul" className="section-title">
            Pilih menurut kebutuhan
          </h2>
          <p className="section-lead">
            Angkanya jumlah laptop yang cocok.
          </p>
          <div className="mt-10">
            <NeedTiles needs={needs} coverage={needCoverage(models.items, needs.map((need) => need.id))} />
          </div>
        </div>
      </section>

      {brands.length > 0 ? (
        <section id="merek" aria-labelledby="merek-judul" className="bg-surface-2 py-16 sm:py-24">
          <div className="container-page">
            <h2 id="merek-judul" className="section-title">
              Pilih menurut merek
            </h2>
            <p className="section-lead">
              Klik merek untuk melihat semua modelnya.
            </p>
            <div className="mt-12">
              <BrandGrid brands={brands} />
            </div>
          </div>
        </section>
      ) : null}

      <section id="mulai" aria-labelledby="mulai-judul" className="scroll-mt-16 py-20 sm:py-28">
        <div className="container-page">
          <h2 id="mulai-judul" className="section-title">
            Cari yang cocok
          </h2>
          <p className="section-lead">
            Isi dua hal ini, hasilnya muncul di halaman berikutnya.
          </p>
          <div className="mt-12">
            <QuickConsult needs={needs} />
          </div>
          <p className="mt-6 text-base text-ink-2">
            Mau lihat-lihat dulu?{" "}
            <Link href="/laptop" className="font-medium text-accent no-underline hover:underline">
              Lihat semua laptop
            </Link>
            .
          </p>
        </div>
      </section>

      <HowItWorks />

      {sampleNeed && sampleResults.length > 0 ? (
        <ResultPreview
          results={sampleResults}
          needName={sampleNeed.name}
          budget={sampleRequest!.budget_max}
          condition={sampleRequest!.condition}
          checked={sample?.data_last_checked ?? null}
        />
      ) : null}

      <section aria-labelledby="isi-database" className="py-20 sm:py-28">
        <div className="container-page text-center">
          <h2 id="isi-database" className="section-title mx-auto max-w-3xl">
            Data yang dipakai
          </h2>
          <p className="section-lead mx-auto">
            Laptop di luar daftar ini tidak ikut dibandingkan. Harganya dari toko dan marketplace
            {checked ? <>, terakhir dicek {checked}</> : null}. Panduan memeriksa laptop bekas belum ada.
          </p>

          <div className="mx-auto mt-12 max-w-4xl text-left">
            <StatTiles
              stats={[
                { label: "model", value: meta.counts.models, Icon: Laptop },
                { label: "konfigurasi", value: meta.counts.variants, Icon: Cpu },
                { label: "catatan harga", value: meta.counts.prices, Icon: Tags },
                { label: "merek", value: brands.length, Icon: Store },
              ]}
            />
          </div>

          <div className="mt-14 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/laptop" className="btn btn-primary btn-lg">
              Lihat semua laptop
            </Link>
            <Link href="/cara-menilai" className="btn btn-secondary btn-lg">
              Cara menilai
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
