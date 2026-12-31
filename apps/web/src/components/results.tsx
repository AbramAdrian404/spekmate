import Link from "next/link";
import { ApiProblem } from "@/components/api-problem";
import { ComparisonPanel } from "@/components/comparison-panel";
import { ExclusionSummary } from "@/components/exclusion-summary";
import { QuickCompare } from "@/components/quick-compare";
import { RecommendationCard } from "@/components/recommendation-card";
import { getRecommendations, load } from "@/lib/api";
import { type ConsultInput, joinNeeds } from "@/lib/consult";
import { formatDateLong, formatRupiah, formatStorage } from "@/lib/format";
import { CONDITION_LABEL } from "@/lib/labels";

const LIMIT = 5;

export async function Results({ input, retryHref }: { input: ConsultInput; retryHref: string }) {
  const loaded = await load(
    getRecommendations({
      needs: input.needs,
      budget_max: input.budget,
      storage_min_gb: input.storageMinGb,
      condition: input.condition,
      portable: input.portable,
      limit: LIMIT,
    }),
  );

  if (!loaded.ok) {
    return (
      <section aria-live="polite" className="mt-10">
        <ApiProblem error={loaded.error} retryHref={retryHref} />
      </section>
    );
  }

  const response = loaded.data;
  const count = response.results.length;
  const checked = formatDateLong(response.data_last_checked);
  const conditionText = input.condition === "semua" ? "baru atau bekas" : CONDITION_LABEL[input.condition].toLowerCase();

  return (
    <section aria-labelledby="hasil" className="mt-10 space-y-6">
      <div className="space-y-2">
        <h2 id="hasil" className="text-2xl font-semibold sm:text-3xl" tabIndex={-1}>
          {count === 0 ? "Belum ada yang cocok" : count === 1 ? "1 rekomendasi" : `${count} rekomendasi`} buat{" "}
          {joinNeeds(response.needs.map((need) => need.name)).toLowerCase()}
        </h2>
        <p className="text-ink-2">
          Budget sampai <strong className="tabular text-ink">{formatRupiah(input.budget)}</strong>, {conditionText}
          {input.storageMinGb ? <>, min storage {formatStorage(input.storageMinGb)}</> : null}
          {input.portable ? ", sering dibawa" : null}.{" "}
          {count > 0 ? (
            <>
              Urut dari yang paling pas, <Link href="/cara-menilai#urutan">lihat cara ngurutinnya</Link>.
            </>
          ) : null}
        </p>
      </div>

      {count === 0 ? (
        <div className="callout" data-tone="info" role="status">
          <div className="space-y-1">
            <p className="font-semibold">Nggak ada laptop di list kami yang pas sama semua pilihanmu.</p>
            <p>
              Coba naikin budget, turunin min storage, atau pilih baru dan bekas sekaligus. Alasan yang nggak masuk ada di bawah.
            </p>
          </div>
        </div>
      ) : (
        <ol className="space-y-5">
          {response.results.map((item) => (
            <RecommendationCard key={`${item.variant_id}-${item.condition}`} item={item} />
          ))}
        </ol>
      )}

      <QuickCompare results={response.results} />

      {count > 1 ? <ComparisonPanel results={response.results} /> : null}

      <ExclusionSummary response={response} />

      {response.notes.length > 0 ? (
        <aside aria-label="Catatan" className="callout" data-tone="info">
          <ul className="space-y-1.5">
            {response.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </aside>
      ) : null}

      {checked ? <p className="text-sm text-ink-3">Data per {checked}.</p> : null}
    </section>
  );
}
