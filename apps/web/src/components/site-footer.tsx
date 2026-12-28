import Link from "next/link";
import { formatDateLong } from "@/lib/format";
import { NAV, SITE } from "@/lib/site";
import type { Meta } from "@/lib/types";
import { Wordmark } from "./logo";

export function SiteFooter({ meta }: { meta: Meta | null }) {
  const checked = formatDateLong(meta?.data_last_checked);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[2fr_1fr_1fr]">
        <div className="space-y-3">
          <Wordmark className="text-xl font-semibold tracking-[-0.02em] text-ink" />
          <p className="measure text-ink-2">Harga dan stok bisa berubah. Cek lagi di toko sebelum beli.</p>
          <p className="text-sm text-ink-3">
            {meta ? (
              <>
                {meta.counts.models} model, {meta.counts.variants} konfigurasi, {meta.counts.prices} harga.
                {checked ? <> Terakhir dicek {checked}.</> : null}
              </>
            ) : (
              "Info tanggal data belum bisa dimuat."
            )}
          </p>
        </div>

        <nav aria-label="Jelajahi">
          <ul className="space-y-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-8 items-center text-ink-2 no-underline hover:text-ink hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Untuk pengembang">
          <ul className="space-y-1">
            <li>
              {/* A plain link on purpose: /api/* is proxied to the Python API by next.config.ts, not a Next page. */}
              <a href="/api/docs" className="inline-flex min-h-8 items-center text-ink-2 no-underline hover:text-ink hover:underline">
                Dokumentasi API
              </a>
            </li>
            {SITE.repoUrl ? (
              <li>
                <a href={SITE.repoUrl} className="inline-flex min-h-8 items-center text-ink-2 no-underline hover:text-ink hover:underline" rel="noreferrer">
                  Kode di GitHub
                </a>
              </li>
            ) : null}
          </ul>
        </nav>

        <p className="text-sm text-ink-3 md:col-span-full">
          © {year} {SITE.name}. Proyek pribadi, dibuat untuk belajar dan portofolio.
        </p>
      </div>
    </footer>
  );
}
