/**
 * The API writes its sentences in the exact words of the data workbook, and a test there checks that they stay the
 * same. Those words are formal ("menempel di papan utama", "nyamannya mulai tingkat 3"). This file turns them into
 * the way the rest of the site talks. Only the wording changes: codes, numbers, names and links pass through as is,
 * and a sentence nobody foresaw is shown with only its formal words swapped.
 */

/** Whole texts, matched exactly. */
const EXACT: Record<string, string> = {
  // Verdicts and statuses
  "Bisa, dengan catatan": "Bisa, tapi ada minusnya",
  "Tidak dinilai": "Nggak dinilai",
  Nyaman: "Aman",
  Cukup: "Pas-pasan",
  "Masih bisa dibawa tiap hari": "Masih oke dibawa tiap hari",
  // Criteria
  "Kartu grafis": "GPU",
  Penyimpanan: "Storage",
  "Jenis layar": "Panel layar",
  "Refresh rate layar": "Refresh rate",
  Bobot: "Berat",
  // Upgrades
  "Menempel di papan utama": "Soldered, nggak bisa ditambah",
  "Lewat slot (bisa diganti)": "Replaceable",
  "Sebagian menempel, sebagian lewat slot": "Sebagian soldered, sebagian replaceable",
  "Bisa diganti": "Replaceable",
  "Menempel, tidak bisa diganti": "Soldered, nggak bisa diganti",
  "Belum diketahui": "Belum ada info",
  "menempel di papan utama, tidak bisa ditambah": "nempel di motherboard, nggak bisa ditambah",
  "bisa diganti dengan yang lebih besar": "bisa diganti yang lebih besar",
  "menempel, tidak bisa diganti": "nempel di motherboard, nggak bisa diganti",
  // Needs
  Pemrograman: "Coding",
  "Mengetik tugas dan laporan, Word, Excel, dan PowerPoint, membuka banyak tab browser, rapat lewat Zoom atau Meet, menonton video kuliah.":
    "Ngetik tugas, Word, Excel, PowerPoint, buka banyak tab, meeting di Zoom atau Meet, nonton video kuliah.",
  "Photoshop, Illustrator, Figma, atau Canva; edit foto, desain poster, dan edit video ringan.": "Photoshop, Illustrator, Figma, Canva, edit foto, bikin poster, edit video ringan.",
  "Menulis kode di VS Code atau IDE lain, menjalankan server lokal, Docker atau mesin virtual, Android Studio, dan membuka banyak halaman dokumentasi.":
    "VS Code atau IDE lain, local server, Docker atau virtual machine, Android Studio.",
  "Game yang tidak terlalu menuntut, seperti Minecraft, Valorant, atau Dota 2 pada pengaturan grafis rendah sampai sedang.": "Minecraft, Valorant, atau Dota 2 di setting low sampai medium.",
  "Game 3D baru yang menuntut (sering disebut AAA) pada pengaturan sedang sampai tinggi.": "Game 3D baru yang berat (AAA) di setting medium sampai high.",
  // What each status and verdict means
  "Nilai sudah mencapai batas nyaman.": "Speknya sudah lega buat kebutuhan ini.",
  "Nilai sudah mencapai batas minimal, tetapi belum mencapai batas nyaman.": "Sudah di atas batas minimal, tapi belum lega.",
  "Nilai masih di bawah batas minimal.": "Speknya di bawah batas minimal.",
  "Nilainya masih kosong atau unknown di tab Varian, jadi belum bisa dinilai. Data yang kosong tidak dianggap bagus dan tidak dianggap jelek.":
    "Datanya belum ada, jadi belum bisa dinilai. Nggak dianggap bagus, nggak dianggap jelek juga.",
  "Batas minimal dan batas nyaman sama-sama dikosongkan, jadi kriteria ini tidak dipakai untuk kebutuhan tersebut.": "Spek ini nggak ngaruh buat kebutuhan itu.",
  "Ada satu kriteria atau lebih yang berstatus Kurang.": "Ada spek yang statusnya Kurang.",
  "Tidak ada yang Kurang, tetapi ada kriteria yang berstatus Belum ada data. Hasil ditahan sampai datanya lengkap.": "Nggak ada yang Kurang, tapi ada spek yang datanya belum ada. Hasilnya ditahan dulu sampai lengkap.",
  "Tidak ada yang Kurang dan data lengkap, tetapi ada kriteria yang baru Cukup. Alasannya ditulis di tab Hasil.": "Nggak ada yang Kurang, tapi ada spek yang masih Pas-pasan. Alasannya ditulis di hasilnya.",
  "Semua kriteria yang dinilai berstatus Nyaman.": "Semua spek yang dinilai statusnya Aman.",
  "Semua batas untuk kebutuhan itu dikosongkan, jadi tidak ada yang bisa dinilai (dicek paling awal).": "Kebutuhan itu nggak punya batas, jadi nggak ada yang bisa dinilai.",
  // How results are ordered
  "Hasil penilaian untuk kebutuhanmu: Cocok dulu, lalu Bisa dengan catatan, lalu Data belum lengkap.": "Hasilnya dulu: Cocok, lalu Bisa tapi ada minusnya, lalu Data belum lengkap.",
  "Kalau kamu memilih 'sering dibawa', yang lebih enak dibawa tiap hari didahulukan.": "Kalau kamu pilih 'Sering dibawa', yang lebih enak dibawa naik.",
  "Penyimpanan bawaan yang sudah memenuhi permintaanmu didahulukan dibanding yang perlu diganti.": "Yang storage bawaannya sudah cukup di atas yang perlu diganti dulu.",
  "Harga acuan di bawah anggaran didahulukan dibanding harga yang bergantung toko.": "Yang pasti masuk budget di atas yang tergantung toko.",
  "Peringatan umum yang lebih sedikit didahulukan.": "Yang catatannya lebih sedikit di atas.",
  "Kriteria yang sudah nyaman lebih banyak didahulukan.": "Yang speknya lebih banyak Aman di atas.",
  "Terakhir, harga acuan yang lebih murah didahulukan.": "Kalau masih sama, yang lebih murah di atas.",
};

/** Applied in this order to everything that is not matched exactly. */
const RULES: [RegExp, string][] = [
  // The rule texts name the workbook's tabs, which visitors never see
  [/kosong atau unknown di tab Varian/g, "belum ada di data kami"],
  [/ \(kolom Windows 11 resmi\? di tab Varian bernilai tidak\)/g, ""],
  [/belum dicatat di tab Varian/g, "belum dicatat"],
  [/Datanya sebagian ada di tab Varian/g, "Sebagian datanya sudah ada"],
  [/Harga bertanggal ada di tab Harga/g, "Harganya sudah dicatat"],

  // Sentences the API builds
  [/^Pilih lebih dari satu kebutuhan\?[\s\S]*$/, "Tiap spek pakai batas paling tinggi dari semua kebutuhan yang kamu pilih. Jadi laptop yang lolos cocok buat semuanya, bukan cuma salah satu."],
  [/^Rekomendasi dipilih dari (\d+) konfigurasi laptop di database kami, bukan dari seluruh pasar\.$/, "Dipilih dari $1 varian laptop yang ada di list kami, bukan seluruh pasar."],
  [/^Belum ada laptop di database kami yang cocok dengan semua syarat\. Coba naikkan anggaran, turunkan syarat penyimpanan, atau pilih baru dan bekas sekaligus\.$/, "Nggak ada laptop di list kami yang pas sama semua pilihanmu. Coba naikin budget, turunin min storage, atau pilih baru dan bekas sekaligus."],
  [/^Laptop bekas: kondisi baterai, layar, dan keyboard tiap unit berbeda dan belum ikut dinilai\. Periksa langsung sebelum membeli\.$/, "Laptop bekas: kondisi baterai, layar, dan keyboard tiap unit beda-beda dan belum ikut dinilai. Cek langsung sebelum beli."],
  [/^Harga acuan (Rp[\d.]+), di bawah anggaran (Rp[\d.]+)/, "Harganya $1, masuk budget $2"],
  [/^Harga bervariasi antar toko: mulai (Rp[\d.]+), tetapi harga acuan (Rp[\d.]+) melewati anggaran (Rp[\d.]+)/, "Beda toko beda harga: mulai $1, tapi harga tengahnya $2, lewat dari budget $3"],
  [/^Tidak ada peringatan umum$/, "Nggak ada catatan khusus"],
  [/^(\d+) peringatan umum perlu dibaca$/, "Ada $1 hal yang perlu kamu tahu"],
  [/^Penyimpanan bawaan (.+), kurang dari (.+) yang diminta, tetapi bisa diganti dengan yang lebih besar \(biaya penggantian belum dihitung di harga\)/, "Storage bawaannya $1, kurang dari $2 yang kamu mau, tapi bisa diganti (biayanya belum masuk harga)"],
  [/^Bisa untuk (.+), dengan catatan$/, "Bisa buat $1, tapi ada minusnya"],
  [/^Belum bisa dipastikan untuk (.+): datanya belum lengkap$/, "Belum pasti buat $1: datanya belum lengkap"],
  [/Semua kriteria yang dinilai sudah nyaman:/g, "Semua spek pentingnya aman:"],
  [/Sudah nyaman:/g, "Yang sudah aman:"],
  [/ cukup, nyamannya (?=mulai|\d|TN|VA|IPS|OLED|peringkat)/g, " pas-pasan, idealnya "],
  [/( GB| Hz) atau lebih(?= \(|[.;]|$)/g, "$1 ke atas"],
  [/di bawah batas minimal/g, "di bawah minimal"],
  [/^Memakai Windows 10: dukungan resmi Microsoft sudah berakhir pada 14 Oktober 2025\. Siapkan naik ke Windows 11\.$/, "Masih Windows 10, padahal support Microsoft sudah habis 14 Oktober 2025. Siap-siap upgrade ke Windows 11."],
  [/sebagian menempel,/g, "sebagian soldered,"],
  [/bisa dinaikkan lewat slot sampai/g, "bisa di-upgrade sampai"],
  [/sudah di batas maksimal/g, "sudah mentok di"],
  [/ada slot, batas maksimalnya belum diketahui/g, "ada slot, tapi maksimalnya belum ada info"],
  [/bisa diganti dengan yang lebih besar/g, "bisa diganti yang lebih besar"],
  [/belum diketahui apakah bisa (ditambah|diganti)/g, "belum ada info bisa $1 atau nggak"],
  [/menempel \(disolder\)/g, "soldered"],
  [/(RAM(?:-nya)?(?: \d+ GB)?) menempel(?: di papan utama)?(?= dan|,|;|\.)/g, "$1 soldered"],
  [/menempel di papan utama/g, "nempel di motherboard"],
  [/papan utama/g, "motherboard"],
  [/(?:[Kk]artu )?[Gg]rafisnya/g, "GPU-nya"],
  [/Intinya (?=paling|cuma)/g, "Core-nya "],
  [/intinya (?=paling|cuma|hanya)/g, "core-nya "],
  [/Masih bisa dibawa tiap hari/g, "Masih oke dibawa tiap hari"],
  [/lebih nyaman/g, "lebih lega"],
  [/belum (?:diketahui|diisi)/g, "belum ada info"],
  [/belum terverifikasi/g, "belum dicek ke sumber resmi"],
  [/Periksa lagi/g, "Cek lagi"],
  [/\b(?:1000|1024) GB/g, "1 TB"],
  [/(\d) inci\b/g, "$1 inch"],
  [/\b(\d+|dua|empat|enam|delapan) inti\b/g, "$1 core"],
  [/pembelajaran mesin \(machine learning\)|pembelajaran mesin/gi, "machine learning"],
  [/mesin virtual/g, "virtual machine"],
  [/lapisan \(layer\)/g, "layer"],
];

/** Formal word to everyday word. "Desain grafis" keeps its "grafis"; everywhere else it means the GPU. */
const WORDS: Record<string, string> = {
  anggaran: "budget",
  penyimpanan: "storage",
  konfigurasi: "varian",
  kriteria: "spek",
  spesifikasi: "spek",
  tingkat: "level",
  peringkat: "ranking",
  bobot: "berat",
  bobotnya: "beratnya",
  merek: "brand",
  berkas: "file",
  pemrograman: "coding",
  pengaturan: "setting",
  kompilasi: "compile",
  nyaman: "aman",
  untuk: "buat",
  bila: "kalau",
  tetapi: "tapi",
  tidak: "nggak",
  hanya: "cuma",
  sehingga: "jadi",
  daripada: "dibanding",
  membeli: "beli",
  tautan: "link",
};
const WORD = new RegExp(`(?<![\\w-])(${Object.keys(WORDS).join("|")})(?![\\w-])`, "gi");
const GRAPHICS = /(?<!desain |setting |tampilan )(?<![\w-])(?:kartu )?grafis(?![\w-])/gi;
const LINK = /(https?:\/\/\S+)/;

const matchCase = (from: string, to: string) => (from[0] === from[0]!.toUpperCase() ? to[0]!.toUpperCase() + to.slice(1) : to);

export function say(text: string): string {
  const exact = EXACT[text];
  if (exact) return exact;
  return text
    .split(LINK)
    .map((part, index) =>
      index % 2 === 1
        ? part
        : RULES.reduce((result, [pattern, to]) => result.replace(pattern, to), part)
            .replace(WORD, (word) => matchCase(word, WORDS[word.toLowerCase()]!))
            .replace(GRAPHICS, "GPU")
            .replace(/GPU bawaan/g, "GPU integrated")
            .replace(/GPU terpisah/g, "GPU dedicated"),
    )
    .join("");
}

/** The fields that hold a sentence or a label. Everything else is a code, a name, a number or a link. */
const SPOKEN = new Set([
  "label", "verdict_label", "status_label", "layout_label", "replaceable_label",
  "value_text", "minimum_text", "comfortable_text",
  "reason", "why", "note", "notes", "text", "meaning", "when", "item", "description", "summary",
  "upgrade_note", "storage_note", "battery_note", "panel_note", "editor_note", "watch_out", "common_issues", "upgrade_source",
  "tier_meaning", "tier_reason", "plain", "ranking_steps", "multi_need_note", "cpu", "gpu", "basis",
]);
/** A need's name sits in fields that also hold laptop names, so only an exact match (or a core count) counts there. */
const NAMES = new Set(["name", "short_name", "need_name"]);

/** A copy of an API answer with its sentences reworded. */
export function sayAll<T>(value: T, key = ""): T {
  if (typeof value === "string") {
    if (SPOKEN.has(key)) return say(value) as T;
    // "AMD Radeon Graphics (7 inti)"
    return (NAMES.has(key) ? (EXACT[value] ?? value.replace(/\((\d+) inti\)/, "($1 core)")) : value) as T;
  }
  if (Array.isArray(value)) return value.map((item) => sayAll(item, key)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([name, item]) => [name, sayAll(item, name)])) as T;
  return value;
}
