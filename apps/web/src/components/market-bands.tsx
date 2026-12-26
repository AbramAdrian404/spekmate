import { bandLabel } from "@/lib/market";
import { needVisual } from "@/lib/need-visuals";
import type { PriceBand } from "@/lib/types";

type NeedCount = PriceBand["needs"][number];

/** Green for "Cocok", amber for "Bisa, dengan catatan", the rest stays grey. The numbers next to it say the same. */
function ShareBar({ need, total }: { need: NeedCount; total: number }) {
  return (
    <span aria-hidden="true" className="flex h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
      <span style={{ width: `${(need.suitable / total) * 100}%`, background: "var(--cocok-edge)" }} />
      <span style={{ width: `${(need.with_notes / total) * 100}%`, background: "var(--bisa-edge)" }} />
    </span>
  );
}

function Counts({ need }: { need: NeedCount }) {
  return (
    <>
      <span className={need.suitable > 0 ? "font-semibold text-ink" : "text-ink-3"}>{need.suitable} cocok</span>
      {need.with_notes > 0 ? <span className="text-ink-3">{need.with_notes} dengan catatan</span> : null}
    </>
  );
}

/** Rows are budgets, columns are uses. On a phone each budget becomes its own block, so nothing scrolls sideways. */
export function MarketBands({ bands, caption }: { bands: PriceBand[]; caption: string }) {
  const needs = bands[0]?.needs ?? [];
  return (
    <>
      <div className="table-wrap hidden bg-surface md:block">
        <table className="data-table">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              <th scope="col">Harga</th>
              {needs.map((need) => {
                const { Icon, tone } = needVisual(need.need_id);
                return (
                  <th key={need.need_id} scope="col" className={`tone-${tone}`}>
                    <span className="flex items-center gap-2">
                      <Icon aria-hidden="true" className="size-5 shrink-0" />
                      {need.short_name}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {bands.map((band) => (
              <tr key={band.low ?? 0}>
                <th scope="row" className="border-t border-line !bg-surface py-3 align-top">
                  <span className="block whitespace-nowrap text-base text-ink">{bandLabel(band)}</span>
                  <span className="font-normal text-ink-3">{band.configurations} laptop</span>
                </th>
                {band.needs.map((need) => (
                  <td key={need.need_id}>
                    <span className="flex flex-col gap-0.5">
                      <Counts need={need} />
                      <span className="mt-1.5 block">
                        <ShareBar need={need} total={band.configurations} />
                      </span>
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-6 md:hidden">
        {bands.map((band) => (
          <li key={band.low ?? 0} className="card p-5">
            <p className="text-lg font-semibold">{bandLabel(band)}</p>
            <p className="text-sm text-ink-3">{band.configurations} laptop</p>
            <dl className="mt-3 space-y-3 text-sm">
              {band.needs.map((need) => (
                <div key={need.need_id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-ink-2">{need.short_name}</dt>
                    <dd className="flex flex-wrap justify-end gap-x-2 text-right">
                      <Counts need={need} />
                    </dd>
                  </div>
                  <ShareBar need={need} total={band.configurations} />
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
