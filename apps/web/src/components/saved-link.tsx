"use client";

import { Bookmark } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSaved } from "@/lib/saved-store";

/** The bookmark with a count in the header. Laptops that left the list are not counted, because the page cannot show them. */
export function SavedLink({ known }: { known: readonly { id: string }[] }) {
  const saved = useSaved() ?? [];
  const pathname = usePathname();
  const count = known.length > 0 ? saved.filter((id) => known.some((entry) => entry.id === id)).length : saved.length;
  return (
    <Link href="/tersimpan" aria-label={`Laptop tersimpan: ${count}`} aria-current={pathname === "/tersimpan" ? "page" : undefined} className="saved-link">
      <Bookmark aria-hidden="true" className="size-5" strokeWidth={1.75} />
      {count > 0 ? <span className="tabular">{count}</span> : null}
    </Link>
  );
}
