import { ExternalLink } from "lucide-react";
import { StoreIcon as Store } from "./icons/spek-icons";
import { formatDate } from "@/lib/format";
import { CONDITION_LABEL } from "@/lib/labels";
import { shopLinks } from "@/lib/shop-links";
import type { ModelDetail } from "@/lib/types";

/** "Cek barangnya": the maker's own page, then the shops our prices came from, so visitors can check for themselves. */
export function ShopLinks({ model, className }: { model: ModelDetail; className?: string }) {
  const links = shopLinks(model.variants);
  if (!model.spec_url && links.length === 0) return null;
  const onlyMarketplace = links.length > 0 && links.every((link) => link.kind === "marketplace");

  return (
    <section className={`card space-y-3 p-5 ${className ?? ""}`} aria-label="Cek barangnya sendiri">
      <h2 className="font-display text-lg font-semibold">
        Cek barangnya sendiri
      </h2>
      {model.spec_url ? (
        <a href={model.spec_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full justify-center">
          Situs resmi {model.brand}
          <ExternalLink aria-hidden="true" className="size-4" />
          <span className="sr-only">(buka di tab baru)</span>
        </a>
      ) : null}
      {links.length > 0 ? (
        <ul className="divide-y divide-line text-sm">
          {links.map((link) => {
            const checked = formatDate(link.checkedOn);
            return (
              <li key={`${link.condition}-${link.url}`} className="py-2.5 first:pt-0 last:pb-0">
                <a href={link.url} target="_blank" rel="noopener noreferrer nofollow" className="flex items-start gap-2 font-semibold">
                  <Store aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink-3" />
                  <span className="min-w-0 break-words">{link.store}</span>
                  <ExternalLink aria-hidden="true" className="mt-1 size-3.5 shrink-0" />
                  <span className="sr-only">(buka di tab baru)</span>
                </a>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 pl-6 text-xs text-ink-3">
                  <span className="tag">{CONDITION_LABEL[link.condition]}</span>
                  <span>{link.kind === "toko_resmi" ? "Toko resmi" : "Marketplace"}</span>
                  <span className="min-w-0">{link.variant}</span>
                  {checked ? <span>dicek {checked}</span> : null}
                </p>
              </li>
            );
          })}
        </ul>
      ) : null}
      <p className="text-xs leading-snug text-ink-3">
        {onlyMarketplace ? "Belum ada toko resmi yang kami catat, jadi ini toko di marketplace. Cek penjual dan garansinya. " : null}
        Harga dan stok bisa sudah berubah sejak dicek. SpekMate tidak mendapat komisi dari tautan ini.
      </p>
    </section>
  );
}
