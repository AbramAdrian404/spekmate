import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { plainRule } from "./plain-rule";

describe("plainRule", () => {
  it("leaves no workbook tab names in any rule text", () => {
    const rules = readFileSync(join(process.cwd(), "../api/laptop_advisor/data/rules.json"), "utf8");
    const named = [...rules.matchAll(/"([^"]*\btab (?:Varian|Hasil|Harga)[^"]*)"/g)].map((match) => match[1]);
    expect(named.length).toBeGreaterThan(0);
    for (const text of named) expect(plainRule(text)).not.toMatch(/\btab (?:Varian|Hasil|Harga)/);
  });

  it("keeps other text as it is", () => {
    expect(plainRule("Ada satu kriteria yang Kurang.")).toBe("Ada satu kriteria yang Kurang.");
  });
});
