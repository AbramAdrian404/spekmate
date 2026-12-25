import type { ReactNode } from "react";
import { CompareTray } from "@/components/compare-tray";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getMeta, getModels, load } from "@/lib/api";
import { searchEntries } from "@/lib/laptop-search";

/**
 * Header, page body and footer of the public site. The admin area does not use it, so visitors never see an
 * admin menu and admins get their own chrome (see app/admin).
 */
export async function SiteShell({ children }: { children: ReactNode }) {
  // The footer shows how fresh the data is. If the API is down the footer still renders, just without it.
  // The header search falls back to a plain search form in the same way.
  const [meta, models] = await Promise.all([load(getMeta()), load(getModels())]);

  return (
    <>
      <a href="#isi" className="skip-link">
        Lewati ke isi halaman
      </a>
      <SiteHeader entries={models.ok ? searchEntries(models.data.items) : []} />
      <main id="isi" className="flex-1">
        {children}
      </main>
      <SiteFooter meta={meta.ok ? meta.data : null} />
      <CompareTray />
    </>
  );
}
