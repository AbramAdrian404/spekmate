"use client";

import { Bookmark } from "lucide-react";
import { cn } from "@/lib/cn";
import { toggleSaved, useSaved } from "@/lib/saved-store";

/** Saves a laptop to this browser's list. "icon": a bare bookmark on a card's picture. "text": with the word next to it. */
export function SaveButton({ id, name, variant = "icon", className }: { id: string; name: string; variant?: "icon" | "text"; className?: string }) {
  const active = useSaved()?.includes(id) ?? false;
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`Simpan ${name}`}
      title={active ? "Hapus dari simpanan" : "Simpan"}
      onClick={() => toggleSaved(id)}
      className={cn("save-button", variant === "icon" ? "size-11 justify-center" : "min-h-11 gap-2 font-medium", className)}
    >
      <Bookmark aria-hidden="true" className="size-5" strokeWidth={1.75} />
      {variant === "text" ? (active ? "Tersimpan" : "Simpan") : null}
    </button>
  );
}
