import { ExternalLink } from "lucide-react";
import { formatDate, specLine } from "@/lib/format";
import { CONDITION_LABEL } from "@/lib/labels";
import { shopLinks } from "@/lib/shop-links";
import type { ModelDetail } from "@/lib/types";

/** "Cek barangnya": the maker's own page, then the shops our prices came from, so visitors can check for themselves. */
export function ShopLinks({ model, className }: { model: ModelDetail; className?: string }) {
  const links = shopLinks(model.variants);
  if (!model.spec_url && links.length === 0) return null;
  const onlyMarketplace = links.length > 0 && links.every((link) => link.kind === "marketplace");

  return (
    <section className={`space-y-3 ${className ?? ""}`} aria-label="Cek barangnya sendiri">
      <h2 className="text-lg font-semibold">
        Cek di toko
      </h2>
      {model.spec_url ? (
        <a href={model.spec_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary justify-center">
          Situs resmi {model.brand}
          <ExternalLink aria-hidden="true" className="size-4" />
          <span className="sr-only">(buka di tab baru)</span>
        </a>
      ) : null}
      {links.length > 0 ? (
        <ul className="divide-y divide-line border-y border-line">
          {links.map((link) => {
            const checked = formatDate(link.checkedOn);
            return (
              <li key={`${link.condition}-${link.url}`} className="py-2.5">
                <a href={link.url} target="_blank" rel="noopener noreferrer nofollow" className="flex items-start gap-2 font-semibold">
                  <span className="min-w-0 break-words">{specLine(link.store)}</span>
                  <ExternalLink aria-hidden="true" className="mt-1 size-3.5 shrink-0" />
                  <span className="sr-only">(buka di tab baru)</span>
                </a>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-ink-3">
                  <span className="tag">{CONDITION_LABEL[link.condition]}</span>
                  <span>{link.kind === "toko_resmi" ? "Toko resmi" : "Marketplace"}</span>
                  <span className="min-w-0">{specLine(link.variant)}</span>
                  {checked ? <span>dicek {checked}</span> : null}
                </p>
              </li>
            );
          })}
        </ul>
      ) : null}
      <p className="text-sm text-ink-3">
        {onlyMarketplace ? "Belum ada toko resmi yang tercatat. Cek penjual dan garansinya. " : null}
        Harga dan stok bisa berubah. Kami tidak dapat komisi dari tautan ini.
      </p>
    </section>
  );
}
