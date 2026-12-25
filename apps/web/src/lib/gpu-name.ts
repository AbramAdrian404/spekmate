/** "NVIDIA GeForce RTX 5050 Laptop" gives "GeForce RTX 5050": the recorded name without the parts only a spec sheet needs. */
export function shortGpu(name: string): string {
  const memory = /\((\d+ GB)\)/.exec(name)?.[1];
  const base = name
    .replace(/\s*\(.*\)/, "")
    .replace(/^(NVIDIA|Qualcomm)\s+/i, "")
    .replace(/\s+Laptop$/i, "")
    .replace(/^(Intel (?:Arc|Iris Xe)|AMD Radeon) Graphics/i, "$1")
    .trim();
  return memory ? `${base} ${memory}` : base;
}

const FAMILIES: [RegExp, string][] = [
  [/GeForce RTX/i, "GeForce RTX"],
  [/Intel Arc/i, "Intel Arc"],
  [/Iris Xe/i, "Intel Iris Xe"],
  [/Intel U?HD/i, "Intel UHD/HD"],
  [/^Intel Graphics/i, "Intel Graphics"],
  [/Radeon/i, "AMD Radeon"],
  [/^Apple/i, "Apple"],
  [/Adreno/i, "Adreno"],
];

/** The product line a graphics chip belongs to, for the filter. A line not listed goes by its own short name. */
export function gpuFamily(name: string): string {
  return FAMILIES.find(([pattern]) => pattern.test(name))?.[1] ?? shortGpu(name);
}

/** Known lines first, in the order above, then the rest by name. */
export function sortFamilies(families: Iterable<string>): string[] {
  const rank = (family: string) => {
    const index = FAMILIES.findIndex(([, label]) => label === family);
    return index < 0 ? FAMILIES.length : index;
  };
  return [...new Set(families)].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, "id"));
}
