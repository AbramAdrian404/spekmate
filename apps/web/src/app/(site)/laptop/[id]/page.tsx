import { TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CompareToggle } from "@/components/compare-toggle";
import { groupVerdicts } from "@/components/model-card";
import { ModelPhoto } from "@/components/model-photo";
import { PhotoCredit } from "@/components/photo-credit";
import { SaveButton } from "@/components/save-button";
import { ShopLinks } from "@/components/shop-links";
import { VariantSection } from "@/components/variant-section";
import { VerdictBadge } from "@/components/verdict-badge";
import { ApiError, getModel, getModels, getPriceHistory, load } from "@/lib/api";
import { plainNotes } from "@/lib/plain-notes";
import { PlainVerdict } from "@/components/plain-verdict";
import { formatDate, formatRupiahRange, specLine } from "@/lib/format";
import { CONDITION_LABEL, salesStatusLabel, sentenceCase } from "@/lib/labels";
import type { ModelDetail } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };

/** Models that exist now are built ahead of time; new ones are built the first time someone asks (and then cached). */
export async function generateStaticParams() {
  const { items } = await getModels();
  return items.map((model) => ({ id: model.id }));
}

async function fetchModel(id: string): Promise<ModelDetail> {
  try {
    return await getModel(id);
  } catch (error) {
    if (error instanceof ApiError && error.kind === "not_found") notFound();
    throw error; // anything else: keep the last good copy of this page instead of caching an error
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const model = await fetchModel(id);
  return {
    title: model.name,
    description: model.summary ?? `Spesifikasi, harga bertanggal, dan penilaian ${model.name} untuk tiap kebutuhan.`,
  };
}

export default async function ModelPage({ params }: Props) {
  const { id } = await params;
  // The history is an extra: when it cannot be loaded, the page is still complete without it.
  const [model, history] = await Promise.all([fetchModel(id), load(getPriceHistory(id))]);
  const priceHistory = history.ok ? history.data.groups : [];
  const estimates = history.ok ? (history.data.estimates ?? []) : []; // an older API does not send them yet
  const status = salesStatusLabel(model.sales_status);
  const groups = groupVerdicts(model);
  const checked = formatDate(model.checked_on);

  const facts = [
    model.year ? `Rilis ${model.year}` : null,
    status?.toLowerCase(),
    model.variant_count === 1 ? "1 konfigurasi" : `${model.variant_count} konfigurasi`,
  ].filter(Boolean);
  const [photo, ...more] = model.images;
  // The marked sentence is about the first configuration and the need it suits best.
  const assessed = model.variants[0]?.assessments ?? [];
  const noted = assessed.find((item) => item.verdict === "cocok") ?? assessed.find((item) => item.verdict === "bisa_dengan_catatan") ?? assessed[0];

  return (
    <div className="container-page pb-16 pt-6 sm:pb-24">
      <nav aria-label="Posisi halaman" className="text-sm text-ink-3">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/laptop">Daftar laptop</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink-2">
            {model.name}
          </li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {photo ? (
          <section aria-label="Foto laptop" className="space-y-3 lg:sticky lg:top-24 lg:self-start">
            <div className="aspect-[4/3]">
              <ModelPhoto image={photo} fallbackAlt={model.name} className="size-full" plate={false} priority sizes="(min-width: 1024px) 50rem, 100vw" />
            </div>
            <PhotoCredit image={photo} />
            {more.length > 0 ? (
              <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {more.map((image) => (
                  <li key={image.url}>
                    <ModelPhoto image={image} fallbackAlt={model.name} className="aspect-[4/3]" sizes="12rem" />
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ) : null}

        <div className={photo ? "space-y-8" : "max-w-3xl space-y-8 lg:col-span-full"}>
          <header className="space-y-2">
            <h1 className="page-title">{model.name}</h1>
            <p className="text-ink-3">{sentenceCase(facts.join(", "))}</p>
          </header>

          {model.price_ranges.length > 0 ? (
            <section aria-label="Kisaran harga" className="space-y-1">
              {model.price_ranges.map((range) => (
                <p key={range.condition} className="flex flex-wrap items-baseline gap-x-2.5">
                  <span className="price text-3xl sm:text-4xl">{formatRupiahRange(range.low, range.high)}</span>
                  <span className="text-ink-3">{CONDITION_LABEL[range.condition].toLowerCase()}</span>
                </p>
              ))}
            </section>
          ) : null}

          {noted ? <PlainVerdict need={noted.need_name.toLowerCase()} notes={plainNotes(noted.criteria)} className="text-xl leading-relaxed sm:text-2xl sm:leading-relaxed" /> : null}

          {model.summary ? <p className="measure text-ink-2">{model.summary}</p> : null}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <SaveButton id={model.id} name={model.name} variant="text" />
            <CompareToggle id={model.id} name={model.name} />
          </div>

          <section aria-label="Ringkasan">
            <dl className="divide-y divide-line border-y border-line">
              {groups.map((group) => (
                <div key={group.verdict} className="grid gap-x-6 gap-y-0.5 py-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
                  <dt>
                    <VerdictBadge verdict={group.verdict} label={group.label} />
                  </dt>
                  <dd className="text-ink">{group.needs.join(", ")}</dd>
                </div>
              ))}
            </dl>
            {model.variants.length > 1 ? <p className="mt-2 text-sm text-ink-3">Menurut konfigurasi terbaiknya.</p> : null}
          </section>

          {model.watch_out ? (
            <aside className="callout" data-tone="warn" aria-label="Yang perlu diperhatikan">
              <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
              <div className="space-y-1">
                <p className="font-semibold">Perlu diperhatikan</p>
                <p>{model.watch_out}</p>
                {model.common_issues ? <p>{model.common_issues}</p> : null}
              </div>
            </aside>
          ) : null}

          <ShopLinks model={model} />
        </div>
      </div>

      {model.variants.length > 1 ? (
        <nav aria-label="Konfigurasi" className="mt-16">
          <h2 className="text-lg font-semibold">Pilih konfigurasi</h2>
          <ul className="mt-2 flex flex-wrap gap-x-8 gap-y-1">
            {model.variants.map((variant) => (
              <li key={variant.id}>
                <a href={`#${variant.id}`}>{specLine(variant.title)}</a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <div className="mt-16 space-y-16">
        {model.variants.map((variant) => (
          <VariantSection
            key={variant.id}
            variant={variant}
            model={model}
            history={priceHistory.filter((group) => group.variant_id === variant.id)}
            estimate={estimates.find((item) => item.variant_id === variant.id)}
          />
        ))}
      </div>
      {checked ? <p className="mt-10 text-sm text-ink-3">Data model ini dicek {checked}.</p> : null}
    </div>
  );
}
