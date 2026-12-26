import type { Condition, PriceObservation } from "./types";

/**
 * Where a visitor can go to check a laptop themselves: the shops behind our price records.
 *
 * Rule agreed with the owner: per condition, official stores come first; marketplace links only show when that
 * condition has no official store at all. Price sources that are not shops (a campus e-catalogue, a bank's points
 * programme) prove a price but are no place to buy, so they never become a shop link.
 */

export type ShopLink = {
  url: string;
  store: string;
  kind: "toko_resmi" | "marketplace";
  condition: Condition;
  variant: string;
  checkedOn: string | null;
  isSearch: boolean;
};

type Priced = { title: string; prices: PriceObservation[] };

/** Hosts that appear as price sources but are not shops. */
const NOT_A_SHOP = new Set(["ekatalog.its.ac.id", "poinxtra.cimbniaga.co.id"]);

const STORE_NAMES: Record<string, string> = {
  "tokopedia.com": "Tokopedia",
  "blibli.com": "Blibli",
  "shopee.co.id": "Shopee",
  "lazada.co.id": "Lazada",
  "store.acer.com": "Acer Store",
  "id.store.asus.com": "ASUS Store",
  "rog.asus.com": "Situs ROG ASUS",
  "hp.com": "HP Store",
  "digimap.co.id": "Digimap",
  "erablue.id": "Erablue",
  "plazait.co.id": "Plaza IT",
  "rimaslaptop.com": "Rimas Laptop",
  "axiooworld.com": "Situs Axioo",
  "advandigital.com": "Situs Advan",
  "els.id": "ELS Computer",
  "poinxtra.cimbniaga.co.id": "Poin Xtra",
  "ekatalog.its.ac.id": "E-katalog ITS",
};

const CONDITION_ORDER: Condition[] = ["baru", "bekas"];
const PER_CONDITION = 3;

function parse(url: string | null | undefined): URL | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed : null;
  } catch {
    return null;
  }
}

function bareHost(url: URL): string {
  return url.hostname.replace(/^www\./, "");
}

export function isSearchLink(url: URL): boolean {
  return /^\/(find|search)(\/|$)/.test(url.pathname);
}

/** "Tokopedia · lenovo-official" for a listing, "Pencarian Tokopedia" for a search page, else the store's name. */
export function storeName(url: URL): string {
  const host = bareHost(url);
  const name = STORE_NAMES[host] ?? host;
  if (host === "tokopedia.com") {
    if (isSearchLink(url)) return "Pencarian Tokopedia";
    const seller = url.pathname.split("/").filter(Boolean)[0];
    return seller ? `${name} · ${seller}` : name;
  }
  return name;
}

/** What to call the place a price came from: the shop's name, or the note itself when it is not a link. */
export function sourceName(source: string | null | undefined): string {
  const url = parse(source);
  return url ? storeName(url) : source || "sumber belum dicatat";
}

export function shopLinks(variants: Priced[]): ShopLink[] {
  const byCondition = new Map<Condition, ShopLink[]>();
  for (const variant of variants) {
    for (const price of variant.prices) {
      const url = price.source_is_link ? parse(price.source) : null;
      if (!url || NOT_A_SHOP.has(bareHost(url))) continue;
      const kind = price.source_type === "toko_resmi" ? "toko_resmi" : "marketplace";
      const list = byCondition.get(price.condition) ?? [];
      list.push({
        url: url.toString(),
        store: storeName(url),
        kind,
        condition: price.condition,
        variant: variant.title,
        checkedOn: price.checked_on ?? null,
        isSearch: isSearchLink(url),
      });
      byCondition.set(price.condition, list);
    }
  }

  const out: ShopLink[] = [];
  for (const condition of CONDITION_ORDER) {
    const all = byCondition.get(condition) ?? [];
    const official = all.filter((link) => link.kind === "toko_resmi");
    const pool = official.length > 0 ? official : all;
    // Search pages are a last resort: none when a real listing exists, and never more than one.
    const listings = pool.filter((link) => !link.isSearch);
    const candidates = listings.length > 0 ? listings : pool.slice(0, 1);
    const seen = new Set<string>();
    const picked = candidates
      // A specific listing beats a search page; then the most recently checked first.
      .sort((a, b) => Number(a.isSearch) - Number(b.isSearch) || (b.checkedOn ?? "").localeCompare(a.checkedOn ?? ""))
      .filter((link) => (seen.has(link.url) ? false : (seen.add(link.url), true)))
      .slice(0, PER_CONDITION);
    out.push(...picked);
  }
  return out;
}
