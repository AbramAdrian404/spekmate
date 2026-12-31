import type { Metadata } from "next";
import { ApiProblem } from "@/components/api-problem";
import { PageHeader } from "@/components/page-header";
import { SavedList } from "@/components/saved-list";
import { getModels, load } from "@/lib/api";

export const metadata: Metadata = {
  title: "Saved",
  description: "Laptop yang kamu save di browser ini.",
  robots: { index: false },
};

export default async function SavedPage() {
  const models = await load(getModels());
  return (
    <>
      <PageHeader title="Saved">
        <p>List ini cuma ada di browser ini. Kalau data browser-nya dihapus, ikut hilang juga.</p>
      </PageHeader>
      <div className="container-page py-8 sm:py-10">{models.ok ? <SavedList models={models.data.items} /> : <ApiProblem error={models.error} retryHref="/tersimpan" />}</div>
    </>
  );
}
