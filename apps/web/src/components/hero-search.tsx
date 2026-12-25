import type { SearchEntry } from "@/lib/laptop-search";
import { LaptopSearch } from "./laptop-search";

/** The search bar on the home page. */
export function HeroSearch({ entries }: { entries: SearchEntry[] }) {
  return (
    <div className="mx-auto max-w-2xl text-left">
      <LaptopSearch
        entries={entries}
        inputId="cari-beranda"
        placeholder="Cari nama laptop, merek, atau prosesor"
        className="h-14 py-1.5 pl-5 pr-1.5"
        inputClassName="text-base sm:text-lg"
        withButton
      />
    </div>
  );
}
