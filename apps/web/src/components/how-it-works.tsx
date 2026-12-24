/**
 * "Cara kerjanya": three steps that are a true sequence, so they are numbered. Set on a shared baseline as a podium,
 * each block taller than the last, so the order reads at a glance and the third step, the reasons, stands highest.
 */
const STEPS = [
  { title: "Pilih kebutuhan", text: "Kuliah, desain, pemrograman, atau game. Boleh lebih dari satu." },
  { title: "Isi anggaran", text: "Tulis angkanya saja, misalnya 8.000.000, atau geser slidernya." },
  { title: "Baca alasannya", text: "Tiap laptop disertai apa yang sudah nyaman, apa yang pas-pasan, dan apa yang perlu diketahui." },
] as const;

export function HowItWorks() {
  return (
    <section id="cara-kerja" aria-labelledby="cara-kerja-judul" className="bg-surface-2 pt-14 sm:pt-20">
      <div className="container-page">
        <h2 id="cara-kerja-judul" className="section-title">
          Cara kerjanya
        </h2>
        <p className="section-lead">Tiga langkah, tanpa mendaftar akun.</p>
        <ol className="mt-10 grid items-end gap-4 lg:mt-4 lg:grid-cols-3">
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
