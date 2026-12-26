import { ChevronDown } from "lucide-react";
import { formatDate, formatRupiahCompact, formatRupiahRange } from "@/lib/format";
import { formatPercent } from "@/lib/market";
import type { PriceEstimate as Estimate } from "@/lib/types";

const POSITION: Record<Estimate["position"], string> = {
  di_bawah: "ada di bawah perkiraan. Cek dulu stok dan garansinya.",
  di_dalam: "masih di dalam perkiraan.",
  di_atas: "ada di atas perkiraan. Bisa karena merek, layar, atau bodinya, yang tidak ikut dihitung.",
};

/** What laptops with the same specs usually cost. A wide range on purpose: a single number would claim too much. */
export function PriceEstimate({ estimate }: { estimate: Estimate }) {
  const outside = Math.round((1 - estimate.coverage) * 10);
  return (
    <div>
      <p className="text-ink-2">
        Laptop baru dengan spek mirip biasanya <strong className="font-semibold text-ink tabular">{formatRupiahRange(estimate.low, estimate.high)}</strong>. Harga acuan yang ini,{" "}
        {formatRupiahCompact(estimate.reference)}, {POSITION[estimate.position]}
      </p>
      <details className="group">
        <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-accent [&::-webkit-details-marker]:hidden">
          Dihitung dari apa?
          <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
        </summary>
        <p className="measure text-sm text-ink-2">
          Dari prosesor, grafis, RAM, dan SSD {estimate.configurations} laptop baru di daftar ini, dengan harga sampai {formatDate(estimate.trained_on)}. Waktu dites,
          tebakannya meleset rata-rata {formatPercent(estimate.average_miss_percent)}, dan sekitar {outside} dari 10 laptop harganya di luar rentang. Perkiraan ini tidak
          memengaruhi rekomendasi.
        </p>
      </details>
    </div>
  );
}
