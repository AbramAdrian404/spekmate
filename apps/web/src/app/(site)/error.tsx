"use client";

import { RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page py-20">
      <div className="mx-auto max-w-xl space-y-5 text-center">
        <h1 className="text-3xl font-semibold">Halamannya gagal dimuat</h1>
        <p className="text-ink-2">
          Server datanya lagi nggak bisa dihubungi. Coba lagi sebentar lagi, ya.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">
            <RefreshCw aria-hidden="true" className="size-4" />
            Coba lagi
          </button>
          <Link href="/" className="btn btn-secondary">
            Ke Home
          </Link>
        </div>
        {error.digest ? <p className="text-xs text-ink-3">Error code: {error.digest}</p> : null}
      </div>
    </div>
  );
}
