import type { Metadata } from "next";
import { ApiProblem } from "@/components/api-problem";
import { CompareTable } from "@/components/compare-table";
import { PageHeader } from "@/components/page-header";
import { ApiError, getModel, getModels, load } from "@/lib/api";
import { compareHref, parseCompare } from "@/lib/compare";
import type { SearchParams } from "@/lib/consult";
import { searchEntries } from "@/lib/laptop-search";

export const metadata: Metadata = {
  title: "Bandingkan laptop",
  description: "Pilih dua atau tiga laptop, lalu lihat harga, spesifikasi, bobot, dan kecocokannya berdampingan.",
};

export default async function BandingkanPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const ids = parseCompare((await searchParams).laptop);
  const [list, ...details] = await Promise.all([load(getModels()), ...ids.map((id) => load(getModel(id)))]);
  // An address can name a laptop that is no longer listed. The others are still worth showing.
  const models = details.flatMap((detail) => (detail.ok ? [detail.data] : []));
  const problem = [list, ...details].flatMap((answer) => (answer.ok || answer.error.kind === "not_found" ? [] : [answer.error]))[0];
  const missing = details.some((detail) => !detail.ok && detail.error.kind === "not_found");

  return (
    <>
      <PageHeader title="Bandingkan laptop">
        <p>Pilih dua atau tiga laptop.</p>
      </PageHeader>
      <div className="container-page space-y-6 py-8 sm:py-10">
        {problem || !list.ok ? (
          <ApiProblem error={problem ?? new ApiError("not_found")} retryHref={compareHref(ids)} />
        ) : (
          <>
            {missing ? (
              <p className="callout" data-tone="info" role="status">
                Ada laptop di tautan ini yang tidak ada di daftar kami.
              </p>
            ) : null}
            <CompareTable models={models} entries={searchEntries(list.data.items)} />
          </>
        )}
      </div>
    </>
  );
}
