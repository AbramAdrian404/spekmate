import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { ComparisonScale } from "./comparison-scale";
import type { NeedTone } from "@/lib/need-visuals";

/**
 * "Belum paham istilahnya?" -- plain-language explanations of the specs the consultation asks
 * about and the ones recommendation cards show, so a non-technical visitor does not have to trust
 * the recommendation blindly. Self-contained (no props): this is general market knowledge, not
 * data from our own small catalog, so it is written to stay true regardless of which laptops are
 * in the database today. Collapsed by default and opened one at a time, so the page stays short
 * for a visitor who only needs one answer.
 */
export function SpecEducation() {
  return (
    <section aria-labelledby="edukasi-judul" className="space-y-5 rounded-3xl bg-surface-2 p-6 sm:p-10">
      <div className="space-y-1.5">
        <h2 id="edukasi-judul" className="text-xl font-semibold sm:text-2xl">
          Bingung sama istilahnya?
        </h2>
        <p className="measure text-ink-2">
          Penjelasan singkat soal RAM, SSD, dan nama prosesor.
        </p>
      </div>

      <div className="space-y-3">
        <Topic id="ram" title="RAM" teaser="Kenapa laptop bisa lemot kalau buka banyak aplikasi">
          <p>
            RAM itu tempat naruh semua yang <strong className="text-ink">lagi kamu buka</strong>. Makin banyak aplikasi dan tab
            yang kebuka, makin banyak RAM yang kepakai. Kalau penuh, laptop mulai lemot tiap pindah aplikasi.
          </p>
          <p>
            <strong className="text-ink">Soldered</strong> artinya RAM nempel permanen di motherboard, jadi nggak bisa ditambah.{" "}
            <strong className="text-ink">Replaceable</strong> artinya bisa dilepas dan diganti sendiri.
          </p>
          <ComparisonScale
            tone="blue"
            steps={[
              { label: "8 GB", fill: 25, note: "Beberapa tab plus satu aplikasi. Ngetik tugas, browsing, nonton video kuliah." },
              { label: "16 GB", fill: 55, note: "Banyak tab, Office, dan meeting barengan. Cukup juga buat desain ringan." },
              { label: "32 GB", fill: 100, note: "Banyak aplikasi berat sekaligus: edit video, virtual machine, IDE besar." },
            ]}
          />
          <Caveat>
            Ini gambaran kasar saja. Aslinya tergantung aplikasi apa yang kamu buka barengan.
          </Caveat>
        </Topic>

        <Topic id="storage" title="Storage" teaser="SSD, HDD, dan beda 256 GB / 512 GB / 1 TB">
          <p>
            Kalau RAM itu <strong className="text-ink">meja kerja</strong>, storage itu <strong className="text-ink">lemarinya</strong>:
            semua file, aplikasi, dan OS disimpan di sini, dan tetap ada walau laptop dimatikan.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <MiniCompare title="SSD" tone="violet" points={["Jauh lebih cepat, laptop nyala dalam hitungan detik", "Lebih tahan guncangan", "Sudah standar di laptop baru"]} />
            <MiniCompare title="HDD" tone="violet" points={["Jauh lebih lambat dari SSD", "Lebih gampang rusak kalau kebentur", "Lebih murah per GB, tapi sudah jarang dipakai"]} />
          </div>
          <ComparisonScale
            tone="violet"
            steps={[
              { label: "256 GB", fill: 25, note: "Windows, aplikasi dasar, dan dokumen. Cepat penuh kalau simpan banyak video atau game." },
              { label: "512 GB", fill: 50, note: "Paling umum. Muat aplikasi, beberapa game, dan file pribadi." },
              { label: "1 TB", fill: 100, note: "Buat yang filenya gede: game AAA, footage video, aset desain." },
            ]}
          />
          <Caveat>
            Kalau SSD-nya replaceable, bisa beli yang kecil dulu dan upgrade belakangan.
          </Caveat>
        </Topic>

        <Topic id="os" title="OS: Windows" teaser="Beda Windows 11 Home dan Pro, dan kenapa bukan soal performa">
          <p>
            Hampir semua laptop selain MacBook pakai Windows. Bedanya cuma edisi Home atau Pro.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <MiniCompare
              title="Windows 11 Home"
              tone="mint"
              points={["Cukup buat semua kebutuhan harian", "Pas buat pribadi, kuliah, dan freelance"]}
            />
            <MiniCompare
              title="Windows 11 Pro"
              tone="mint"
              points={["Ada tambahan BitLocker dan Remote Desktop", "Bisa masuk ke jaringan kantor", "Perlu kalau laptopnya diatur tim IT kantor"]}
            />
          </div>
          <Caveat tone="warn">
            Home dan Pro <strong className="text-ink">sama cepatnya</strong>. Yang bikin laptop kencang itu prosesor, RAM, dan storage.
          </Caveat>
        </Topic>

        <Topic id="intel" title="Intel Core dan Core Ultra" teaser="i3, i5, i7, i9, dan bedanya sama Core Ultra">
          <ComparisonScale
            tone="amber"
            steps={[
              { label: "Core i3", fill: 25, note: "Yang ringan: dokumen, browsing, video call." },
              { label: "Core i5", fill: 55, note: "Paling umum: multitasking harian, kerja kantor, kuliah." },
              { label: "Core i7", fill: 80, note: "Lebih berat: edit foto dan video, file besar." },
              { label: "Core i9", fill: 100, note: "Kerja berat terus-terusan, biasanya di laptop gaming atau workstation." },
            ]}
          />
          <p>
            <strong className="text-ink">Core Ultra</strong> itu seri Intel yang lebih baru. Ultra 5/7/9 kurang lebih setara i5/i7/i9, tapi GPU integrated-nya lebih kuat, lebih hemat daya, dan kebanyakan punya NPU, chip khusus buat fitur AI.
          </p>
          <Caveat tone="warn">
            Core Ultra <strong className="text-ink">nggak otomatis lebih kencang</strong> dari Core i. Tergantung generasi, modelnya, dan pendinginan laptopnya. Dua laptop sama-sama Core Ultra 7 bisa beda performanya.
          </Caveat>
        </Topic>

        <Topic id="amd" title="AMD Ryzen" teaser="Ryzen 3-9, arti U/HS/HX, dan Intel vs AMD">
          <ComparisonScale
            tone="coral"
            steps={[
              { label: "Ryzen 3", fill: 25, note: "Setara i3: tugas ringan, dokumen, browsing." },
              { label: "Ryzen 5", fill: 55, note: "Setara i5: paling umum, multitasking harian." },
              { label: "Ryzen 7", fill: 80, note: "Setara i7: kerja yang lebih berat." },
              { label: "Ryzen 9", fill: 100, note: "Setara i9: performa tinggi." },
            ]}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <MiniCompare title="Akhiran U" tone="coral" points={["Hemat daya, baterai lebih awet", "Laptop tipis dan ringan"]} />
            <MiniCompare title="Akhiran HS" tone="coral" points={["Tengah-tengah: kencang tapi masih hemat", "Lebih kencang dari seri U"]} />
            <MiniCompare title="Akhiran HX" tone="coral" points={["Paling kencang, paling boros daya", "Laptop gaming dan workstation"]} />
          </div>
          <p>
            Jangan cuma lihat angka 5 atau 7-nya. Ryzen 5 lama bisa jauh lebih lemot dari Ryzen 5 baru, jadi bandingin nama lengkapnya, misalnya Core i5-1335U sama Ryzen 5 7430U.
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <ExampleUser name="Mahasiswa, cuma buat dokumen" need="i3/Ryzen 3 atau i5/Ryzen 5 seri U sudah lebih dari cukup." />
            <ExampleUser name="Mahasiswa desain" need="i5/Ryzen 5 ke atas. Utamakan RAM dan GPU, bukan cuma prosesornya." />
            <ExampleUser name="Gamer" need="Yang paling ngaruh GPU-nya. Cari yang ada GeForce RTX, prosesornya seri HS atau HX." />
            <ExampleUser name="Sering buka banyak aplikasi sekaligus" need="RAM besar dulu, minimal i5/Ryzen 5." />
          </div>
          <Caveat>
            Intel atau AMD sama-sama oke. Nggak ada yang selalu menang, tergantung model dan kebutuhanmu.
          </Caveat>
        </Topic>
      </div>

      <p className="text-sm text-ink-3">
        Di sini prosesor dan GPU kami bagi jadi level 1 sampai 5.{" "}
        <a href="/cara-menilai#tingkat">Lihat cara kerjanya</a>.
      </p>
    </section>
  );
}

function Topic({
  id,
  title,
  teaser,
  children,
}: {
  id: string;
  title: string;
  teaser: string;
  children: ReactNode;
}) {
  return (
    <details id={`edukasi-${id}`} className="group scroll-mt-24 rounded-xl border border-line bg-surface">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-3 hover:bg-surface-2">
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">{title}</span>
          <span className="block truncate text-sm text-ink-2">{teaser}</span>
        </span>
        <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-ink-3 transition-transform group-open:rotate-180" />
      </summary>
      <div className="measure space-y-4 border-t border-line px-4 py-4 sm:px-5">{children}</div>
    </details>
  );
}

function MiniCompare({ title, tone, points }: { title: string; tone: NeedTone; points: string[] }) {
  return (
    <div className={`tone-${tone} rounded-xl border border-line bg-surface p-4`}>
      <p className="font-semibold text-ink">{title}</p>
      <ul className="mt-2 space-y-1.5 text-sm text-ink-2">
        {points.map((point) => (
          <li key={point} className="flex gap-2">
            <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: "var(--tone)" }} />
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ExampleUser({ name, need }: { name: string; need: string }) {
  return (
    <div className="rounded-xl bg-surface-2 p-3.5">
      <p className="text-sm font-semibold text-ink">{name}</p>
      <p className="mt-0.5 text-sm text-ink-2">{need}</p>
    </div>
  );
}

function Caveat({ tone = "info", children }: { tone?: "info" | "warn"; children: ReactNode }) {
  return (
    <p className="callout text-sm" data-tone={tone}>
      <span>{children}</span>
    </p>
  );
}
