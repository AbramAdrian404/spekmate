import Link from "next/link";
import type { SearchEntry } from "@/lib/laptop-search";
import { SITE } from "@/lib/site";
import { HeaderSearch } from "./header-search";
import { HeaderShell } from "./header-shell";
import { Wordmark } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { SavedLink } from "./saved-link";

/** One flat bar on the page's own background: logo and links left, search in the middle, saved laptops and the main button right. */
export function SiteHeader({ entries }: { entries: SearchEntry[] }) {
  return (
    <HeaderShell>
      <div className="nav-bar">
        <Link href="/" className="flex min-h-11 shrink-0 items-center no-underline" aria-label={`${SITE.name}, ke beranda`}>
          <Wordmark className="text-xl font-bold tracking-[-0.03em] text-ink" />
        </Link>
        <NavLinks withoutMain className="hidden lg:block" />
        <HeaderSearch entries={entries} className="ml-auto xl:mx-auto xl:w-full xl:max-w-sm" />
        <div className="flex shrink-0 items-center gap-2">
          <SavedLink known={entries} />
          <Link href="/konsultasi" className="btn btn-primary hidden px-5 md:inline-flex">
            Cari rekomendasi
          </Link>
          <MobileMenu entries={entries} />
        </div>
      </div>
    </HeaderShell>
  );
}
