/** The whole route from data to order, as five numbered steps. The counts come from the rules themselves, not from copy. */
export function AssessmentFlow({ criteria, statuses, verdicts }: { criteria: number; statuses: number; verdicts: number }) {
  const steps = [
    { title: "Data laptop", detail: "Spesifikasi tiap konfigurasi dan harga bertanggal" },
    { title: "Batas kebutuhan", detail: `${criteria} hal dibandingkan dengan batas minimal dan nyaman` },
    { title: "Status kriteria", detail: `${statuses} kemungkinan, dari Nyaman sampai Belum ada data` },
    { title: "Penilaian akhir", detail: `${verdicts} hasil, dicek berurutan` },
    { title: "Urutan", detail: "Yang paling pas tampil di atas" },
  ];
  return (
    <ol className="list-decimal space-y-2 pl-5">
      {steps.map(({ title, detail }) => (
        <li key={title}>
          <span className="block font-semibold text-ink">{title}</span>
          <span>{detail}</span>
        </li>
      ))}
    </ol>
  );
}
