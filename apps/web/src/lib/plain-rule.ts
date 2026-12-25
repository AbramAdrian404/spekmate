/** The rule texts were written for the data workbook and name its tabs, which visitors never see. Swap those words out. */
const REPLACEMENTS: [RegExp, string][] = [
  [/kosong atau unknown di tab Varian/g, "belum ada di data kami"],
  [/ \(kolom Windows 11 resmi\? di tab Varian bernilai tidak\)/g, ""],
  [/ ditulis di tab Hasil/g, " ditulis di hasilnya"],
  [/belum dicatat di tab Varian/g, "belum dicatat"],
  [/Datanya sebagian ada di tab Varian/g, "Sebagian datanya sudah ada"],
  [/Harga bertanggal ada di tab Harga/g, "Harganya sudah dicatat"],
];

export function plainRule(text: string | null | undefined): string {
  return REPLACEMENTS.reduce((result, [pattern, replacement]) => result.replace(pattern, replacement), text ?? "");
}
