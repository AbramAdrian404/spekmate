import { cn } from "@/lib/cn";
import type { Status, Verdict } from "@/lib/types";

type Tone = "cocok" | "bisa" | "data" | "kurang" | "netral";

const VERDICTS: Record<Verdict, { tone: Tone; label: string }> = {
  cocok: { tone: "cocok", label: "Cocok" },
  bisa_dengan_catatan: { tone: "bisa", label: "Bisa, tapi ada minusnya" },
  data_belum_lengkap: { tone: "data", label: "Data belum lengkap" },
  kurang_cocok: { tone: "kurang", label: "Kurang cocok" },
  tidak_dinilai: { tone: "netral", label: "Nggak dinilai" },
};

const STATUSES: Record<Status, { tone: Tone; label: string }> = {
  nyaman: { tone: "cocok", label: "Aman" },
  cukup: { tone: "bisa", label: "Pas-pasan" },
  kurang: { tone: "kurang", label: "Kurang" },
  belum_ada_data: { tone: "data", label: "Belum ada data" },
  tidak_dinilai: { tone: "netral", label: "Nggak dinilai" },
};

interface BadgeProps {
  size?: "sm" | "md";
  className?: string;
}

/** Color is never the only signal: every verdict also says itself in words. */
export function VerdictBadge({ verdict, label, size = "md", className }: BadgeProps & { verdict: Verdict; label?: string }) {
  const { tone, label: fallback } = VERDICTS[verdict];
  return (
    <span className={cn("badge", size === "sm" && "badge-sm", className)} data-tone={tone} data-verdict={verdict}>
      {label ?? fallback}
    </span>
  );
}

/** Same look, for one criterion (RAM, storage, ...) rather than a whole laptop. */
export function StatusBadge({ status, label, size = "sm", className }: BadgeProps & { status: Status; label?: string }) {
  const { tone, label: fallback } = STATUSES[status];
  return (
    <span className={cn("badge", size === "sm" && "badge-sm", className)} data-tone={tone} data-status={status}>
      {label ?? fallback}
    </span>
  );
}
