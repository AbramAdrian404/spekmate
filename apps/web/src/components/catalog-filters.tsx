import { Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import type { BrandEntry } from "@/lib/brands";
import type { NeedInfo } from "@/lib/types";

export interface CatalogValues {
  q: string;
  merek: string;
  kebutuhan: string;
  kondisi: string;
  urut: string;
}

export function CatalogFilters({ needs, brands, values }: { needs: NeedInfo[]; brands: BrandEntry[]; values: CatalogValues }) {
  const active = Boolean(values.q || values.merek || values.kebutuhan || values.kondisi || values.urut);
  return (
    <Form action="/laptop" className="grid items-end gap-4 rounded-3xl bg-surface-2 p-6 sm:grid-cols-2 lg:grid-cols-5" aria-label="Filter laptop">
      <div className="sm:col-span-2 lg:col-span-1">
        <label htmlFor="cari" className="field-label">
          Cari nama
        </label>
        <input id="cari" name="q" type="search" defaultValue={values.q} placeholder="Contoh: thinkpad" className="field-input" maxLength={80} />
      </div>

      <div>
        <label htmlFor="merek" className="field-label">
          Brand
        </label>
        <select id="merek" name="merek" defaultValue={values.merek} className="field-input">
          <option value="">Semua brand</option>
          {values.merek && !brands.some((brand) => brand.name === values.merek) ? <option value={values.merek}>{values.merek}</option> : null}
          {brands.map((brand) => (
            <option key={brand.slug} value={brand.name}>
              {brand.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="cocok-untuk" className="field-label">
          Cocok buat
        </label>
        <select id="cocok-untuk" name="kebutuhan" defaultValue={values.kebutuhan} className="field-input">
          <option value="">Semua kebutuhan</option>
          {needs.map((need) => (
            <option key={need.id} value={need.id}>
              {need.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="kondisi" className="field-label">
          Kondisi
        </label>
        <select id="kondisi" name="kondisi" defaultValue={values.kondisi} className="field-input">
          <option value="">Semua kondisi</option>
          <option value="baru">Baru</option>
          <option value="bekas">Bekas</option>
        </select>
      </div>

      <div>
        <label htmlFor="urut" className="field-label">
          Sort by
        </label>
        <select id="urut" name="urut" defaultValue={values.urut} className="field-input">
          <option value="">Nama (A-Z)</option>
          <option value="harga">Termurah</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-3 lg:col-span-full">
        <button type="submit" className="btn btn-primary">
          <Search aria-hidden="true" className="size-4" />
          Terapkan
        </button>
        {active ? (
          <Link href="/laptop" className="btn btn-quiet">
            Reset
          </Link>
        ) : null}
      </div>
    </Form>
  );
}
