import type { Metadata } from "next";
import { ApiProblem } from "@/components/api-problem";
import { PageHeader } from "@/components/page-header";
import { SavedList } from "@/components/saved-list";
import { getModels, load } from "@/lib/api";

export const metadata: Metadata = {
  title: "Laptop tersimpan",
  description: "Laptop yang kamu simpan di browser ini.",
  robots: { index: false },
};

export default async function SavedPage() {
  const models = await load(getModels());
  return (
    <>
      <PageHeader title="Laptop tersimpan">
        <p>Daftar ini hanya ada di browser yang kamu pakai sekarang. Kalau data browser dihapus, daftarnya ikut hilang.</p>
      </PageHeader>
      <div className="container-page py-8 sm:py-10">{models.ok ? <SavedList models={models.data.items} /> : <ApiProblem error={models.error} retryHref="/tersimpan" />}</div>
    </>
  );
}
