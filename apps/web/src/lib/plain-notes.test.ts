import { describe, expect, it } from "vitest";
import { recommendation } from "@/test/fixtures";
import { plainNotes } from "./plain-notes";

const item = (key: string, status: string, value_text: string | null) => ({ key, status, value_text }) as Parameters<typeof plainNotes>[0][number];

describe("plainNotes", () => {
  it("sorts the parts by the engine's own status and names them in plain words", () => {
    const notes = plainNotes([item("cpu", "nyaman", "tingkat 3 dari 5"), item("ram", "cukup", "8 GB"), item("storage", "nyaman", "1024 GB"), item("refresh", "kurang", "60 Hz")]);
    expect(notes).toEqual({ good: ["prosesor", "penyimpanan 1 TB"], tight: ["RAM 8 GB"], short: ["layar 60 Hz"], ram: null });
  });

  it("says nothing about parts without data or that the need does not look at", () => {
    const notes = plainNotes([item("gpu", "belum_ada_data", null), item("display", "tidak_dinilai", "IPS")]);
    expect(notes).toEqual({ good: [], tight: [], short: [], ram: null });
  });

  it("only says the RAM can or cannot grow when that is known", () => {
    const upgrade = (label: string, note: string) => ({ ...recommendation().upgrade, ram: { label, note } });
    expect(plainNotes([], upgrade("Lewat slot (bisa diganti)", "bisa dinaikkan lewat slot sampai 32 GB")).ram).toBe("bisa");
    expect(plainNotes([], upgrade("Lewat slot (bisa diganti)", "ada slot, batas maksimalnya belum diketahui")).ram).toBeNull();
    expect(plainNotes([], upgrade("Menempel di papan utama", "tidak bisa ditambah setelah beli")).ram).toBe("tidak");
    expect(plainNotes([], upgrade("Belum diketahui", "belum diketahui apakah bisa ditambah")).ram).toBeNull();
  });
});
