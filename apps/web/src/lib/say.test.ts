import { describe, expect, it } from "vitest";
import { say, sayAll } from "./say";

describe("say", () => {
  it("turns the engine's labels into the words the site uses", () => {
    expect(["Nyaman", "Cukup", "Kurang", "Bisa, dengan catatan", "Penyimpanan"].map(say)).toEqual(["Aman", "Pas-pasan", "Kurang", "Bisa, tapi ada minusnya", "Storage"]);
    expect(["Menempel di papan utama", "Lewat slot (bisa diganti)", "Bisa diganti"].map(say)).toEqual(["Soldered, nggak bisa ditambah", "Replaceable", "Replaceable"]);
  });

  it("rewords a reason without touching its numbers", () => {
    expect(say("RAM 8 GB cukup, nyamannya 16 GB atau lebih (menempel di papan utama, tidak bisa ditambah). Sudah nyaman: prosesor, penyimpanan.")).toBe(
      "RAM 8 GB pas-pasan, idealnya 16 GB ke atas (nempel di motherboard, nggak bisa ditambah). Yang sudah aman: prosesor, storage.",
    );
    expect(say("Prosesor tingkat 2 dari 5, di bawah batas minimal (tingkat 3); layar IPS cukup, nyamannya OLED.")).toBe("Prosesor level 2 dari 5, di bawah minimal (level 3); layar IPS pas-pasan, idealnya OLED.");
    expect(say("Harga bervariasi antar toko: mulai Rp7.729.000, tetapi harga acuan Rp8.575.750 melewati anggaran Rp8.000.000")).toBe(
      "Beda toko beda harga: mulai Rp7.729.000, tapi harga tengahnya Rp8.575.750, lewat dari budget Rp8.000.000",
    );
  });

  it("keeps the opposite meanings apart", () => {
    expect(say("Prosesor tidak resmi mendukung Windows 11.")).toBe("Prosesor nggak resmi mendukung Windows 11.");
    expect(say("belum diketahui apakah bisa ditambah")).toBe("belum ada info bisa ditambah atau nggak");
    expect(say("sebagian menempel, sudah di batas maksimal 16 GB")).toBe("sebagian soldered, sudah mentok di 16 GB");
  });

  it("calls graphics the GPU, except in design work, and never edits a link", () => {
    expect(say("Grafis bawaan cukup untuk desain grafis.")).toBe("GPU integrated cukup buat desain grafis.");
    expect(say("Sumber: https://toko.id/tingkat-untuk-anggaran untuk kode ini")).toBe("Sumber: https://toko.id/tingkat-untuk-anggaran buat kode ini");
  });

  it("never shows the names of the workbook's tabs", () => {
    for (const text of [
      "Nilainya masih kosong atau unknown di tab Varian, jadi belum bisa dinilai. Data yang kosong tidak dianggap bagus dan tidak dianggap jelek.",
      "Prosesor tidak resmi mendukung Windows 11 (kolom Windows 11 resmi? di tab Varian bernilai tidak).",
      "Tidak ada yang Kurang dan data lengkap, tetapi ada kriteria yang baru Cukup. Alasannya ditulis di tab Hasil.",
      "Cakupan sRGB dan DCI-P3 belum dicatat di tab Varian.",
      "Harga bertanggal ada di tab Harga, tetapi aturan wajar atau mahal belum disusun.",
    ])
      expect(say(text)).not.toMatch(/\btab (?:Varian|Hasil|Harga)/);
  });
});

describe("sayAll", () => {
  it("rewords only labels and sentences: codes, ids, names and links stay as they are", () => {
    const answer = { id: "pemrograman", status: "nyaman", status_label: "Nyaman", model_name: "ASUS Vivobook untuk Anggaran", url: "https://x.id/untuk", price: 5, items: [{ name: "Pemrograman", why: ["Cocok untuk pemrograman"] }] };
    expect(sayAll(answer)).toEqual({ ...answer, status_label: "Aman", items: [{ name: "Coding", why: ["Cocok buat coding"] }] });
  });
});
