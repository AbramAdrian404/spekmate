import Link from "next/link";
import type { SearchEntry } from "@/lib/laptop-search";
import { SITE } from "@/lib/site";
import { HeaderSearch } from "./header-search";
import { HeaderShell } from "./header-shell";
import { Logo, Wordmark } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";

export function SiteHeader({ entries }: { entries: SearchEntry[] }) {
  return (
    <HeaderShell>
      <div className="container-page relative">
        <div className="nav-pill">
          <Link href="/" className="group flex min-h-11 shrink-0 items-center gap-2.5 no-underline" aria-label={`${SITE.name}, ke beranda`}>
            <Logo className="size-8" />
            <Wordmark className="text-lg font-semibold tracking-[-0.01em] text-ink" />
          </Link>
          <NavLinks className="ml-auto hidden md:block" />
          {/* Below md the links are in the menu, so this pushes the icons to the right edge. */}
          <span aria-hidden="true" className="ml-auto md:hidden" />
          <HeaderSearch entries={entries} />
          <MobileMenu entries={entries} />
          <span aria-hidden="true" className="nav-led" />
        </div>
      </div>
    </HeaderShell>
  );
}
