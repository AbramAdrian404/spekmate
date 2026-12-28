interface Step {
  title: string;
  detail: string;
}

/** The scoring pipeline as five connected steps. The counts come from the rules themselves, not from copy. */
export function AssessmentFlow({ criteria, statuses, verdicts }: { criteria: number; statuses: number; verdicts: number }) {
  const steps: Step[] = [
    { title: "Data laptop", detail: "Spesifikasi tiap konfigurasi dan harga bertanggal" },
    { title: "Batas kebutuhan", detail: `${criteria} hal dibandingkan dengan batas minimal dan nyaman` },
    { title: "Status kriteria", detail: `${statuses} kemungkinan, dari Nyaman sampai Belum ada data` },
    { title: "Penilaian akhir", detail: `${verdicts} hasil, dicek berurutan` },
    { title: "Urutan", detail: "Yang paling pas tampil di atas" },
  ];
  return (
    <ol className="grid gap-3 md:grid-cols-5">
      {steps.map(({ title, detail }, index) => (
        <li key={title} className="relative flex gap-4 rounded-3xl border border-line bg-surface p-5 md:flex-col md:gap-3">
          <span aria-hidden="true" className="w-4 shrink-0 text-lg font-semibold text-accent tabular">
            {index + 1}
          </span>
          <span>
            <span className="block text-lg font-semibold text-ink">{title}</span>
            <span className="mt-1 block text-sm leading-snug text-ink-2">{detail}</span>
          </span>
          {index < steps.length - 1 ? (
            <span aria-hidden="true" className="absolute -right-2.5 top-1/2 z-10 hidden size-5 -translate-y-1/2 rounded-full border border-line bg-surface md:block">
              <svg viewBox="0 0 20 20" className="size-5 text-accent"><path d="M7 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
