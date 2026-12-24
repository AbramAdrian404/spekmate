import { CalendarIcon, ChatIcon, ChecklistIcon, InspectIcon, UpgradeIcon } from "@/components/icons/spek-icons";
import type { IconComponent } from "@/lib/need-visuals";
import Link from "next/link";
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
import { formatDateLong } from "@/lib/format";
import { heroSampleRequests, homeSampleRequest, pickHeroSlides } from "@/lib/home-sample";

/**
 * The five principles. Copy is plain standard Indonesian with no pronouns for the reader: full stops instead of long
 * dashes, straight punctuation, and "belum tersedia" for what is not done yet.
 */
const PRINCIPLES: ReadonlyArray<{ title: string; text: string; ready: boolean; Icon: IconComponent }> = [
  {
    title: "Jujur soal upgrade",
    text: "Untuk setiap konfigurasi dijelaskan apakah RAM menempel di papan utama atau lewat slot, apakah penyimpanan dapat diganti, dan apakah informasinya sudah diverifikasi.",
    ready: true,
    Icon: UpgradeIcon,
  },
  {
    title: "Rekomendasi sesuai aktivitas",
    text: "Jawaban atas pertanyaan seperti cukup atau tidaknya untuk kuliah, desain, atau pemrograman, dalam bahasa sehari-hari. Cukup sebutkan aktivitasnya, bukan nama komponen.",
    ready: true,
    Icon: ChatIcon,
  },
  {
    title: "Cara menilai yang terbuka",
    text: "Semua batas dan aturan dapat dibaca di halaman Cara menilai. Tidak ada skor yang disembunyikan, dan data yang sama selalu menghasilkan penilaian yang sama.",
    ready: true,
    Icon: ChecklistIcon,
  },
  {
    title: "Data bertanggal",
    text: "Setiap harga mencantumkan tanggal dan sumbernya. Bila datanya belum ada, ditulis belum ada, bukan ditebak.",
    ready: true,
    Icon: CalendarIcon,
  },
  {
    title: "Panduan laptop bekas per model",
    text: "Harga bekas sudah ikut dihitung. Panduan memeriksa unit bekas untuk setiap model belum tersedia.",
    ready: false,
    Icon: InspectIcon,
  },
];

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
      <section className="border-b border-line">
        <div className="container-page grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.1] sm:text-5xl" style={{ letterSpacing: "-0.03em" }}>
              Cari laptop yang cukup untuk kebutuhanmu
            </h1>
            <p className="mt-5 max-w-lg text-lg text-ink-2">
              Sebutkan mau dipakai untuk apa dan berapa anggarannya. SpekMate memilih dari {meta.counts.models} laptop yang harganya kami catat, lalu
              menjelaskan alasannya.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/konsultasi" className="btn btn-primary btn-lg">
                Temukan laptop
              </Link>
              <Link href="/laptop" className="btn btn-secondary btn-lg">
                Lihat daftar laptop
              </Link>
            </div>
            <div className="mt-8 border-t border-line-strong pt-5">
              <p className="mb-2 text-ink-2">Sudah punya incaran?</p>
              <HeroSearch />
            </div>
          </div>
          <HeroCarousel slides={heroSlides} />
        </div>
      </section>

      <section id="mulai" aria-labelledby="mulai-judul" className="scroll-mt-16 bg-surface-2 py-14 sm:py-20">
        <div className="container-page">
          <h2 id="mulai-judul" className="section-title">
            Mulai dari kebutuhan
          </h2>
          <p className="section-lead">Pilih kegunaannya dan isi anggaran. Hasilnya muncul di halaman berikutnya.</p>
          <div className="mt-8">
            <QuickConsult needs={needs} />
          </div>
        </div>
      </section>

      <section id="kebutuhan" aria-labelledby="kebutuhan-judul" className="py-14 sm:py-20">
        <div className="container-page">
          <h2 id="kebutuhan-judul" className="section-title">
            Berapa yang cocok untuk tiap kegunaan
          </h2>
          <p className="section-lead">Dihitung dari {meta.counts.models} laptop di database. Pilih satu untuk melihat daftarnya.</p>
          <div className="mt-8">
            <NeedTiles needs={needs} coverage={needCoverage(models.items, needs.map((need) => need.id))} />
          </div>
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

      {brands.length > 0 ? (
        <section id="merek" aria-labelledby="merek-judul" className="border-t border-line py-14 sm:py-20">
          <div className="container-page">
            <h2 id="merek-judul" className="section-title">
              Cari menurut merek
            </h2>
            <div className="mt-8">
              <BrandGrid brands={brands} />
            </div>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="beda" className="border-t border-line py-14 sm:py-20">
        <div className="container-page grid gap-12 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-20">
          <div>
            <h2 id="beda" className="section-title">
              Yang kami pegang
            </h2>
            <ul className="mt-8 border-t border-line-strong">
              {PRINCIPLES.map(({ title, text, ready, Icon }) => (
                <li key={title} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-4 border-b border-line-strong py-5">
                  <Icon aria-hidden="true" className="mt-0.5 size-7" />
                  <div>
                    <h3 className="text-lg font-bold">
                      {title}
                      {ready ? null : <span className="font-medium text-ink-3"> (belum tersedia)</span>}
                    </h3>
                    <p className="mt-1 text-ink-2">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="section-title">Isi database</h2>
            <p className="mt-3 mb-8 text-ink-2">
              Masih kecil. Rekomendasi hanya dipilih dari sini, bukan dari seluruh pasar{checked ? <>. Terakhir dicek {checked}</> : null}.
            </p>
            <StatTiles
              stats={[
                { label: "model", value: meta.counts.models },
                { label: "konfigurasi", value: meta.counts.variants },
                { label: "catatan harga", value: meta.counts.prices },
                { label: "merek", value: brands.length },
              ]}
            />
          </div>
        </div>
      </section>
    </>
  );
}
