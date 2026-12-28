// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { answerKey, collectAnswers, DEFAULT_BUDGET, DEFAULT_NEED } from "@/lib/home-answers";
import { NEEDS, recommendation } from "@/test/fixtures";
import { HomeFinder } from "./home-finder";

const study = answerKey(DEFAULT_NEED, DEFAULT_BUDGET);
const answers = collectAnswers([
  { key: study, results: [recommendation({ variant_id: "a", model_id: "satu", model_name: "Laptop Satu" }), recommendation({ variant_id: "b", model_id: "dua", model_name: "Laptop Dua", verdict: "bisa_dengan_catatan", verdict_label: "Bisa, dengan catatan", criteria: [{ key: "ram", label: "RAM", status: "cukup", status_label: "Cukup", value_text: "8 GB" }] })] },
  { key: answerKey("kuliah-dan-kantor", 15_000_000), results: [] },
  { key: answerKey("kuliah-dan-kantor", 20_000_000), results: [recommendation({ variant_id: "c", model_id: "tiga", model_name: "Laptop Tiga" })] },
]);

const show = () => render(<HomeFinder needs={NEEDS} answers={answers} />);

describe("HomeFinder", () => {
  it("is a GET form, so the sentence also works before the script has loaded", () => {
    const { container } = show();
    expect(screen.getByRole("form", { name: "Cari laptop" })).toHaveAttribute("action", "/konsultasi#hasil");
    expect(screen.getByLabelText("Untuk apa laptopnya?")).toHaveAttribute("name", "kebutuhan");
    expect(screen.getByLabelText("Anggaran maksimal")).toHaveAttribute("name", "anggaran");
    expect(container.querySelector("input[name='kondisi']")).toHaveValue("baru");
  });

  it("starts with an answer, best first, each linking to its exact configuration", () => {
    show();
    expect(screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent)).toEqual(["Laptop Satu", "Laptop Dua"]);
    expect(within(screen.getByRole("heading", { name: "Laptop Satu" })).getByRole("link")).toHaveAttribute("href", "/laptop/satu#a");
  });

  it("marks what is fine and what to watch out for, in words as well as color", () => {
    show();
    expect(screen.getByText("RAM 16 GB")).toHaveClass("mark-good");
    expect(screen.getByText("RAM 8 GB")).toHaveClass("mark-weak");
    expect(screen.getByText(/Pas-pasan di/)).toBeInTheDocument();
  });

  it("changes the answer with the word, and points to a budget that does have laptops", async () => {
    const user = userEvent.setup();
    show();
    await user.selectOptions(screen.getByLabelText("Untuk apa laptopnya?"), "kuliah-dan-kantor");
    expect(screen.queryByText("Laptop Satu")).toBeNull();
    expect(screen.getByText(/Belum ada laptop baru di daftar kami yang cukup buat .* dengan Rp15 juta/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Coba Rp20 juta" }));
    expect(screen.getByRole("heading", { name: "Laptop Tiga" })).toBeInTheDocument();
  });

  it("does not claim there are no laptops when the answer could not be loaded", async () => {
    const user = userEvent.setup();
    show();
    await user.selectOptions(screen.getByLabelText("Anggaran maksimal"), "5000000");
    expect(screen.getByText(/Hasilnya belum bisa dimuat/)).toBeInTheDocument();
  });
});
