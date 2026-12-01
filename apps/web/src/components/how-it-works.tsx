import type { CSSProperties } from "react";
import { ChatIcon, TargetIcon, WalletIcon } from "./icons/spek-icons";

/**
 * "Cara kerjanya": three steps that are a true sequence, so they are numbered. Laid out as rising steps, each a step
 * higher than the last, with its number floating above it, so the order reads at a glance and the third step, the
 * reasons, lands on top.
 */
const STEPS = [
  {
    title: "Pilih kebutuhan",
    text: "Kuliah, desain, pemrograman, atau game. Boleh lebih dari satu.",
    Icon: TargetIcon,
    tone: "blue",
  },
  {
    title: "Isi anggaran",
    text: "Tulis angkanya saja, misalnya 8.000.000, atau geser slidernya.",
    Icon: WalletIcon,
    tone: "violet",
  },
  {
    title: "Baca alasannya",
    text: "Tiap laptop disertai apa yang sudah nyaman, apa yang pas-pasan, dan apa yang perlu diketahui.",
    Icon: ChatIcon,
    tone: "mint",
  },
] as const;

export function HowItWorks() {
  return (
    <section
      id="cara-kerja"
      aria-labelledby="cara-kerja-judul"
      className="steps-section relative overflow-hidden py-20 sm:py-28"
    >
      <div className="container-page relative">
        <h2 id="cara-kerja-judul" className="reveal section-title">
          Cara kerjanya.
        </h2>
        <p
          className="reveal section-lead"
          style={{ "--reveal-delay": "80ms" } as CSSProperties}
        >
          Tiga langkah, tanpa mendaftar akun.
        </p>

        <ol className="steps-podium mt-16 grid items-end gap-6 lg:grid-cols-3 lg:gap-5">
          {STEPS.map(({ title, text, Icon, tone }, index) => (
            <li
              key={title}
              className={`tone-${tone} reveal step-card relative`}
              data-step={index + 1}
              style={
                {
                  "--reveal-delay": `${index * 110}ms`,
                  "--float-delay": `${index * -1.3}s`,
                } as CSSProperties
              }
            >
              <span aria-hidden="true" className="step-number">
                {index + 1}
              </span>
              <div className="step-body rounded-[1.75rem] p-7 pt-14 sm:p-8 sm:pt-16">
                <span className="tone-chip grid size-14 place-items-center rounded-2xl">
                  <Icon className="size-8" />
                </span>
                <h3 className="mt-5 text-2xl">
                  <span className="sr-only">Langkah {index + 1}: </span>
                  {title}
                </h3>
                <p className="mt-2 text-lg text-ink-2">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
