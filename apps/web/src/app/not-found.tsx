import Link from "next/link";
import { SiteShell } from "@/components/site-shell";

export default function NotFound() {
  return (
    <SiteShell>
      <div className="container-page py-20">
        <div className="mx-auto max-w-xl space-y-5 text-center">
          <h1 className="text-3xl font-semibold">Halamannya nggak ketemu</h1>
          <p className="text-ink-2">Mungkin link-nya salah ketik, atau laptopnya belum ada di list kami.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/laptop" className="btn btn-primary">
              Lihat semua laptop
            </Link>
            <Link href="/konsultasi" className="btn btn-secondary">
              Cari rekomendasi
            </Link>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
