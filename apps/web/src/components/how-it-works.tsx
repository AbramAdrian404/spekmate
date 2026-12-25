import { ChatIcon, TargetIcon, WalletIcon } from "./icons/spek-icons";

/**
 * "Cara kerjanya": three steps that are a true sequence, so they are numbered. Laid out as rising steps, each a step
 * higher than the last, with its number floating above it, so the order reads at a glance and the third step, the
 * reasons, lands on top.
 */
const STEPS = [
  {
    title: "Pilih kebutuhan",
    text: "Boleh lebih dari satu.",
    Icon: TargetIcon,
    tone: "blue",
  },
  {
    title: "Isi anggaran",
    text: "Batas paling tinggi yang mau dikeluarkan.",
    Icon: WalletIcon,
    tone: "violet",
  },
  {
    title: "Baca alasannya",
    text: "Tiap laptop ada keterangan bagian mana yang cukup dan mana yang kurang.",
    Icon: ChatIcon,
    tone: "mint",
  },
] as const;

export function HowItWorks() {
  return (
    <section id="cara-kerja" aria-labelledby="cara-kerja-judul" className="steps-section relative overflow-hidden py-20 sm:py-28">
      <div className="container-page relative">
        <h2 id="cara-kerja-judul" className="section-title">
          Cara kerjanya
        </h2>

        <ol className="steps-podium mt-16 grid items-end gap-6 lg:grid-cols-3 lg:gap-5">
          {STEPS.map(({ title, text, Icon, tone }, index) => (
            <li
              key={title}
              className={`tone-${tone} step-card relative`}
              data-step={index + 1}
            >
              <span aria-hidden="true" className="step-number">
                {index + 1}
              </span>
              <div className="step-body rounded-[1.75rem] p-7 pt-14 sm:p-8 sm:pt-16">
                <span className="tone-chip grid size-14 place-items-center rounded-2xl">
                  <Icon className="size-8" />
                </span>
                <h3 className="mt-5 text-2xl">{title}</h3>
                <p className="mt-2 text-lg text-ink-2">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
