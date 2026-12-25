/**
 * "Cara kerjanya": three steps that are a true sequence, so they are numbered. Set on a shared baseline as a podium,
 * each block taller than the last, so the order reads at a glance and the third step, the reasons, stands highest.
 */
const STEPS = [
  { title: "Pilih kebutuhan", text: "Boleh lebih dari satu." },
  { title: "Isi anggaran", text: "Batas paling tinggi yang mau dikeluarkan." },
  { title: "Baca alasannya", text: "Tiap laptop ada keterangan bagian mana yang cukup dan mana yang kurang." },
] as const;

export function HowItWorks() {
  return (
    <section id="cara-kerja" aria-labelledby="cara-kerja-judul" className="py-10 sm:py-14">
      <div className="container-page">
        <h2 id="cara-kerja-judul" className="section-title">
          Cara kerjanya
        </h2>
        <ol className="podium mt-8 grid items-end gap-3 sm:mt-0 sm:grid-cols-3 sm:gap-0">
          {STEPS.map(({ title, text }, index) => (
            <li key={title} className="step-card" data-step={index + 1}>
              <span aria-hidden="true" className="step-number tabular">
                {index + 1}
              </span>
              <div className="step-body">
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-1.5 text-ink-2">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
