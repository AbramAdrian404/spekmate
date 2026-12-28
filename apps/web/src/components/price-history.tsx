import { ChevronDown } from "lucide-react";
import { formatDate, formatRupiah, formatRupiahCompact } from "@/lib/format";
import { CONDITION_LABEL } from "@/lib/labels";
import { type Chart, priceChart } from "@/lib/price-chart";
import { sourceName } from "@/lib/shop-links";
import type { PriceHistoryGroup, ShopHistory } from "@/lib/types";

/** One color per shop, in a fixed order. The dash pattern tells them apart without color. */
const LINES = [
  { color: "var(--accent)", dash: undefined },
  { color: "var(--series-2)", dash: "7 4" },
  { color: "var(--series-3)", dash: "2 4" },
  { color: "var(--series-4)", dash: "10 3 2 3" },
  { color: "var(--series-5)", dash: "4 2" },
] as const;

const STOCK_TEXT = { tersedia: "ada", habis: "habis" } as const;

function SourceLink({ source, isLink }: { source?: string | null; isLink: boolean }) {
  const name = sourceName(source);
  if (!isLink || !source) return <>{name}</>;
  return (
    <a href={source} target="_blank" rel="noopener noreferrer nofollow">
      {name}
      <span className="sr-only"> (buka di tab baru)</span>
    </a>
  );
}

function LineChart({ chart }: { chart: Chart }) {
  // The numbers are in the table under it; for a screen reader the picture is one short sentence.
  const label = `Grafik harga di ${chart.lines.length} toko, ${formatDate(chart.from)} sampai ${formatDate(chart.to)}. Angkanya ada di tabel di bawah.`;
  return (
    <figure className="space-y-3">
      <div role="img" aria-label={label} className="pr-2 pt-2">
        <div aria-hidden="true" className="flex gap-2 text-xs text-ink-3 tabular">
          <div className="relative h-44 w-16 shrink-0 sm:h-52">
            {chart.ticks.map((tick) => (
              <span key={tick.price} className="absolute right-0 -translate-y-1/2 whitespace-nowrap" style={{ top: `${tick.y}%` }}>
                {formatRupiahCompact(tick.price)}
              </span>
            ))}
          </div>
          <div className="relative h-44 flex-1 sm:h-52">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
              {chart.ticks.map((tick) => (
                <line key={tick.price} x1="0" x2="100" y1={tick.y} y2={tick.y} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
              ))}
              {chart.lines.map((line, index) => (
                <polyline
                  key={line.source ?? index}
                  points={line.points.map((point) => `${point.x},${point.y}`).join(" ")}
                  fill="none"
                  stroke={LINES[index % LINES.length].color}
                  strokeDasharray={LINES[index % LINES.length].dash}
                  strokeWidth="2"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
            {chart.lines.flatMap((line, index) =>
              line.points.map((point) => (
                <span
                  key={`${line.source}-${point.day}`}
                  title={`${sourceName(line.source)}, ${formatDate(point.day)}: ${formatRupiah(point.price)}`}
                  className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface"
                  style={{ left: `${point.x}%`, top: `${point.y}%`, background: LINES[index % LINES.length].color }}
                />
              )),
            )}
          </div>
        </div>
        <div aria-hidden="true" className="mt-3 flex justify-between pl-[4.5rem] text-xs text-ink-3">
          <span>{formatDate(chart.from)}</span>
          <span>{formatDate(chart.to)}</span>
        </div>
      </div>
      <figcaption>
        <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-2">
          {chart.lines.map((line, index) => (
            <li key={line.source ?? index} className="flex items-center gap-2">
              <svg aria-hidden="true" width="26" height="8" className="shrink-0">
                <line x1="1" x2="25" y1="4" y2="4" stroke={LINES[index % LINES.length].color} strokeDasharray={LINES[index % LINES.length].dash} strokeWidth="2.5" />
              </svg>
              {sourceName(line.source)}
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}

function HistoryTable({ shops, caption }: { shops: ShopHistory[]; caption: string }) {
  const rows = shops
    .flatMap((shop) => shop.checks.map((check) => ({ ...check, source: shop.source, isLink: shop.source_is_link })))
    .sort((a, b) => b.checked_on.localeCompare(a.checked_on));
  return (
    <details className="group">
      <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-accent [&::-webkit-details-marker]:hidden">
        Lihat semua pengecekan
        <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="table-wrap mt-2">
        <table className="data-table">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              <th scope="col">Tanggal</th>
              <th scope="col">Toko</th>
              <th scope="col">Harga</th>
              <th scope="col">Stok</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                <td className="whitespace-nowrap">{formatDate(row.checked_on)}</td>
                <td>
                  <SourceLink source={row.source} isLink={row.isLink} />
                </td>
                <td className="whitespace-nowrap tabular">{typeof row.price === "number" ? formatRupiah(row.price) : "tidak tampil"}</td>
                <td>{row.stock ? STOCK_TEXT[row.stock] : "tidak dicatat"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/**
 * The lowest price seen, when it was last checked, and how it moved. New and used each get their own block.
 * Under three checks at one shop there is no line: two dots would look like a trend that nobody has seen.
 */
export function PriceHistory({ groups, idPrefix }: { groups: PriceHistoryGroup[]; idPrefix: string }) {
  if (groups.length === 0) return null;
  return (
    <div className="space-y-4">
      {groups.map((group) => {
        const chart = priceChart(group.shops);
        const dates = new Set(group.shops.flatMap((shop) => shop.checks.map((check) => check.checked_on)));
        const name = CONDITION_LABEL[group.condition].toLowerCase();
        const headingId = `${idPrefix}-riwayat-${group.condition}`;
        return (
          <section key={group.condition} aria-labelledby={headingId} className="space-y-3">
            <h4 id={headingId} className="font-semibold">
              Riwayat harga {name}
            </h4>
            <p className="text-ink-2">
              Terendah <strong className="font-semibold text-ink tabular">{formatRupiah(group.lowest.price)}</strong> di{" "}
              <SourceLink source={group.lowest.source} isLink={group.lowest.source_is_link} />, {formatDate(group.lowest.checked_on)}
              {group.lowest.stock === "habis" ? ", tapi stoknya habis" : null}. Terakhir dicek {formatDate(group.last_checked)}.
            </p>
            {chart ? <LineChart chart={chart} /> : null}
            {chart ? null : (
              <p className="text-sm text-ink-3">
                {dates.size === 1 ? "Baru dicek sekali" : "Pengecekannya belum cukup"}, jadi naik turunnya belum kelihatan.
              </p>
            )}
            {dates.size > 1 ? <HistoryTable shops={group.shops} caption={`Semua pengecekan harga ${name}`} /> : null}
          </section>
        );
      })}
    </div>
  );
}
