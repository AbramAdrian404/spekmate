import { describe, expect, it } from "vitest";
import { gpuFamily, shortGpu, sortFamilies } from "./gpu-name";

describe("shortGpu", () => {
  it.each([
    ["NVIDIA GeForce RTX 5050 Laptop", "GeForce RTX 5050", "GeForce RTX"],
    ["NVIDIA GeForce RTX 3050 Laptop (6 GB)", "GeForce RTX 3050 6 GB", "GeForce RTX"],
    ["Intel Arc Graphics (7 inti)", "Intel Arc", "Intel Arc"],
    ["Intel Arc Graphics 140V (8 inti Xe2)", "Intel Arc 140V", "Intel Arc"],
    ["Intel Iris Xe Graphics (80 EU)", "Intel Iris Xe", "Intel Iris Xe"],
    ["Intel UHD Graphics 620", "Intel UHD Graphics 620", "Intel UHD/HD"],
    ["Intel HD Graphics 620", "Intel HD Graphics 620", "Intel UHD/HD"],
    ["Intel Graphics (Raptor Lake-H, 48 EU)", "Intel Graphics", "Intel Graphics"],
    ["AMD Radeon 780M", "AMD Radeon 780M", "AMD Radeon"],
    ["AMD Radeon Graphics (7 inti)", "AMD Radeon", "AMD Radeon"],
    ["Apple M1 GPU (7 atau 8 inti)", "Apple M1 GPU", "Apple"],
    ["Qualcomm Adreno X1-45", "Adreno X1-45", "Adreno"],
  ])("%s", (name, short, family) => {
    expect(shortGpu(name)).toBe(short);
    expect(gpuFamily(name)).toBe(family);
  });

  it("puts GeForce RTX first and unknown lines last", () => {
    expect(sortFamilies(["Zzz", "AMD Radeon", "GeForce RTX", "AMD Radeon"])).toEqual(["GeForce RTX", "AMD Radeon", "Zzz"]);
  });
});
