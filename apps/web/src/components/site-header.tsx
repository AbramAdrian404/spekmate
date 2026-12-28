import Link from "next/link";
import type { SearchEntry } from "@/lib/laptop-search";
import { SITE } from "@/lib/site";
import { HeaderSearch } from "./header-search";
import { HeaderShell } from "./header-shell";
import { Wordmark } from "./wordmark";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { SavedLink } from "./saved-link";

/** One flat bar on the page's own background: name and links left, search and saved laptops right. */
export function SiteHeader({ entries }: { entries: SearchEntry[] }) {
  return (
    <HeaderShell>
      <div className="nav-bar">
        <Link href="/" className="flex min-h-11 shrink-0 items-center no-underline" aria-label={`${SITE.name}, ke beranda`}>
          <Wordmark className="text-[1.4rem]" />
        </Link>
        <NavLinks className="hidden lg:block" />
        <HeaderSearch entries={entries} className="ml-auto xl:w-72" />
        <div className="flex shrink-0 items-center gap-2">
          <SavedLink known={entries} />
          <MobileMenu entries={entries} />
        </div>
      </div>
    </HeaderShell>
  );
}
