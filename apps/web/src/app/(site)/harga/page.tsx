import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ApiProblem } from "@/components/api-problem";
import { MarketBands } from "@/components/market-bands";
import { PageHeader } from "@/components/page-header";
import { ShopSpread } from "@/components/shop-spread";
import { getMarket, load } from "@/lib/api";
import { formatDate, formatRupiahCompact, specLine } from "@/lib/format";
import { CONDITION_LABEL } from "@/lib/labels";
import { budgetSentences, formatPercent } from "@/lib/market";
import { sourceName } from "@/lib/shop-links";
import type { Market, MarketCondition } from "@/lib/types";

export const metadata: Metadata = {
  title: "Harga laptop",
  description: "Budget berapa cukup buat apa, seberapa jauh beda harga antar toko, dan harga mana yang baru berubah.",
};

const lower = (part: MarketCondition) => CONDITION_LABEL[part.condition].toLowerCase();

function Question({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-5">
      <h2 id={id} className="text-2xl font-semibold sm:text-3xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Spread({ part }: { part: MarketCondition }) {
  const spread = part.shop_spread;
  if (!spread) return null;
  const middle = part.condition === "baru" ? 10_000_000 : 5_000_000;
  return (
    <div>
      <h3 className="text-xl font-semibold">Laptop {lower(part)}</h3>
      <p className="measure mt-1 text-ink-2">
        Biasanya beda {formatPercent(spread.median_percent)}. Untuk laptop {formatRupiahCompact(middle)}, itu sekitar{" "}
        {formatRupiahCompact((middle * spread.median_percent) / 100)}. Ini yang bedanya paling jauh:
      </p>
      <div className="mt-2">
        <ShopSpread spread={spread} />
      </div>
    </div>
  );
}

function Changes({ parts }: { parts: MarketCondition[] }) {
  const withChanges = parts.filter((part) => part.changes.length > 0);
  if (withChanges.length === 0) {
    const rechecked = parts.reduce((sum, part) => sum + part.rechecked, 0);
    return (
      <p className="measure text-ink-2">
        {rechecked > 0
          ? `Tidak ada. ${rechecked} harga sudah dicek ulang, dan semuanya masih sama.`
          : "Belum tahu. Harganya baru dicek sekali di tiap toko, jadi belum ada yang bisa dibandingkan."}
      </p>
    );
  }
  return withChanges.map((part) => (
    <div key={part.condition}>
      <h3 className="text-xl font-semibold">Laptop {lower(part)}</h3>
      <ul className="mt-2 divide-y divide-line">
        {part.changes.map((change) => (
          <li key={`${change.laptop.variant_id}-${change.source}`} className="py-4">
            <Link href={`/laptop/${encodeURIComponent(change.laptop.model_id)}#${change.laptop.variant_id}`} className="font-semibold">
              {change.laptop.name}
            </Link>
            <p className="text-ink-2">
              {change.percent < 0 ? "Turun" : "Naik"} {formatPercent(change.percent)}, dari {formatRupiahCompact(change.before)} ({formatDate(change.before_on)}) jadi{" "}
              {formatRupiahCompact(change.after)} ({formatDate(change.after_on)}) di {sourceName(change.source)}.
            </p>
            <p className="text-sm text-ink-3">{specLine(change.laptop.title)}</p>
          </li>
        ))}
      </ul>
    </div>
  ));
}

function NewAndUsed({ pairs }: { pairs: Market["new_and_used"] }) {
  if (pairs.length === 0) {
    return <p className="measure text-ink-2">Belum tahu. Belum ada laptop yang harga baru dan bekasnya sama-sama tercatat.</p>;
  }
  return (
    <>
      {pairs.length < 10 ? (
        <p className="measure text-ink-2">
          Baru {pairs.length} laptop yang harga baru dan bekasnya sama-sama tercatat, jadi belum bisa dipukul rata.
        </p>
      ) : null}
      <ul className="divide-y divide-line">
        {pairs.map(({ laptop, used, percent, ...pair }) => (
          <li key={laptop.variant_id} className="py-4">
            <Link href={`/laptop/${encodeURIComponent(laptop.model_id)}#${laptop.variant_id}`} className="font-semibold">
              {laptop.name}
            </Link>
            <p className="text-ink-2">
              Baru {formatRupiahCompact(pair.new)}, bekas {formatRupiahCompact(used)}.{" "}
              {Math.abs(percent) < 2 ? "Hampir sama." : `Bekasnya ${formatPercent(percent)} lebih ${percent < 0 ? "murah" : "mahal"}.`}
            </p>
            <p className="text-sm text-ink-3">{specLine(laptop.title)}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

export default async function HargaPage() {
  const answer = await load(getMarket());
  if (!answer.ok) {
    // An API that is still one version behind does not know this address. That must not stop the web from building.
    // Anything else is thrown, like on the home page, so the last good copy of the page stays up.
    if (answer.error.kind !== "not_found") throw answer.error;
    return (
      <div className="container-page py-12">
        <ApiProblem error={answer.error} retryHref="/harga" />
      </div>
    );
  }
  const { conditions, new_and_used, freshness } = answer.data;

  return (
    <>
      <PageHeader title="Harga laptop">
        <p>
          Dari laptop yang ada di daftar kami, bukan seluruh pasar.
          {freshness.oldest && freshness.newest ? ` Harganya dicek antara ${formatDate(freshness.oldest)} dan ${formatDate(freshness.newest)}.` : null}
        </p>
      </PageHeader>

      <div className="container-page space-y-16 py-10 sm:space-y-20 sm:py-14">
        <Question id="budget" title="Budget segini cukup buat apa?">
          {conditions.map((part) => (
            <div key={part.condition} className="space-y-4 not-first-of-type:pt-6">
              <h3 className="text-xl font-semibold">Laptop {lower(part)}</h3>
              <ul className="measure list-disc space-y-1 pl-5 text-ink-2">
                {budgetSentences(part.bands).map((sentence) => (
                  <li key={sentence}>{sentence}</li>
                ))}
              </ul>
              <MarketBands bands={part.bands} caption={`Jumlah laptop ${lower(part)} yang cocok untuk tiap kebutuhan, menurut harga`} />
            </div>
          ))}
          <p className="text-sm text-ink-3">
            Yang dihitung konfigurasinya. Satu model bisa punya lebih dari satu. <Link href="/cara-menilai">Cara menilainya</Link>
          </p>
        </Question>

        <Question id="toko" title="Perlu bandingkan toko dulu?">
          <p className="measure text-ink-2">
            Perlu. Laptop yang sama persis bisa beda jauh harganya. Tapi cek stoknya juga, karena yang paling murah kadang sudah habis.
          </p>
          {conditions.map((part) => (
            <Spread key={part.condition} part={part} />
          ))}
        </Question>

        <Question id="berubah" title="Ada yang harganya berubah?">
          <Changes parts={conditions} />
        </Question>

        <Question id="bekas" title="Beli bekas hemat berapa?">
          <NewAndUsed pairs={new_and_used} />
        </Question>

        <Question id="umur-harga" title="Harganya masih berlaku?">
          <p className="measure text-ink-2">
            {freshness.stale > 0
              ? `Belum tentu. ${freshness.stale} dari ${freshness.prices} harga di sini terakhir dicek lebih dari ${freshness.stale_after_days} hari lalu. Buka tautan tokonya sebelum memutuskan.`
              : `Semua harga di sini dicek dalam ${freshness.stale_after_days} hari terakhir. Tetap buka tautan tokonya sebelum memutuskan.`}
          </p>
        </Question>
      </div>
    </>
  );
}
