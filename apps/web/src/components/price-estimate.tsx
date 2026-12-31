import { ChevronDown } from "lucide-react";
import { formatDate, formatRupiahCompact, formatRupiahRange } from "@/lib/format";
import { formatPercent } from "@/lib/market";
import type { PriceEstimate as Estimate } from "@/lib/types";

const POSITION: Record<Estimate["position"], string> = {
  di_bawah: "lebih murah dari biasanya. Cek dulu stok dan garansinya.",
  di_dalam: "masih wajar.",
  di_atas: "lebih mahal dari biasanya. Bisa karena brand, layar, atau bodinya, yang nggak ikut dihitung.",
};

/** What laptops with the same specs usually cost. A wide range on purpose: a single number would claim too much. */
export function PriceEstimate({ estimate }: { estimate: Estimate }) {
  const outside = Math.round((1 - estimate.coverage) * 10);
  return (
    <div>
      <p className="text-ink-2">
        Laptop baru dengan spek mirip biasanya <strong className="font-semibold text-ink tabular">{formatRupiahRange(estimate.low, estimate.high)}</strong>. Harga yang ini,{" "}
        {formatRupiahCompact(estimate.reference)}, {POSITION[estimate.position]}
      </p>
      <details className="group">
        <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-accent [&::-webkit-details-marker]:hidden">
          Hitungnya dari mana?
          <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
        </summary>
        <p className="measure text-sm text-ink-2">
          Dari prosesor, grafis, RAM, dan SSD {estimate.configurations} laptop baru di list ini, dengan harga sampai {formatDate(estimate.trained_on)}. Waktu dites, melesetnya rata-rata {formatPercent(estimate.average_miss_percent)}, dan sekitar {outside} dari 10 laptop harganya di luar range. Ini nggak ngaruh ke rekomendasi.
        </p>
      </details>
    </div>
  );
}
