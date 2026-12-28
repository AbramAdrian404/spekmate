import { describe, expect, it } from "vitest";
import { NEEDS, recommendation } from "@/test/fixtures";
import { answerFor, answerKey, collectAnswers, firstBudgetWith, HOME_BUDGETS, homeQuestions, shortSpecs } from "./home-answers";

const need = NEEDS[0]!.id;

describe("homeQuestions", () => {
  it("asks one real consultation per need and budget, for new laptops only", () => {
    const questions = homeQuestions(NEEDS);
    expect(questions).toHaveLength(NEEDS.length * HOME_BUDGETS.length);
    expect(questions[0]!.request).toEqual({ needs: [need], budget_max: HOME_BUDGETS[0], condition: "baru", limit: 10 });
    expect(new Set(questions.map(({ key }) => key)).size).toBe(questions.length);
  });
});

describe("collectAnswers", () => {
  it("keeps the engine's order", () => {
    const key = answerKey(need, 8_000_000);
    const answers = collectAnswers([{ key, results: [recommendation({ variant_id: "b", model_id: "b", model_name: "B" }), recommendation({ variant_id: "a", model_id: "a", model_name: "A" })] }]);
    expect(answerFor(answers, need, 8_000_000)?.map((laptop) => laptop.name)).toEqual(["B", "A"]);
  });

  it("shows a model once, with its best configuration, and at most four models", () => {
    const key = answerKey(need, 8_000_000);
    const results = ["x", "x", "y", "z", "p", "q"].map((model_id, index) => recommendation({ model_id, variant_id: `v${index}` }));
    const answers = collectAnswers([{ key, results }]);
    expect(answerFor(answers, need, 8_000_000)?.map((laptop) => laptop.variantId)).toEqual(["v0", "v2", "v3", "v4"]);
  });

  it("keeps each need's own verdict for the same laptop", () => {
    const answers = collectAnswers([
      { key: answerKey("satu", 8_000_000), results: [recommendation({ variant_id: "a", verdict: "cocok" })] },
      { key: answerKey("dua", 8_000_000), results: [recommendation({ variant_id: "a", verdict: "bisa_dengan_catatan" })] },
    ]);
    expect(answerFor(answers, "satu", 8_000_000)?.[0]?.verdict).toBe("cocok");
    expect(answerFor(answers, "dua", 8_000_000)?.[0]?.verdict).toBe("bisa_dengan_catatan");
  });

  it("tells 'could not load' (null) apart from 'nothing fits' (empty)", () => {
    const answers = collectAnswers([
      { key: answerKey(need, 5_000_000), results: [] },
      { key: answerKey(need, 8_000_000), results: null },
    ]);
    expect(answerFor(answers, need, 5_000_000)).toEqual([]);
    expect(answerFor(answers, need, 8_000_000)).toBeNull();
  });
});

describe("firstBudgetWith", () => {
  it("finds the lowest budget that has laptops, or null", () => {
    const answers = collectAnswers([
      { key: answerKey(need, 5_000_000), results: [] },
      { key: answerKey(need, 15_000_000), results: [recommendation({})] },
      { key: answerKey(need, 20_000_000), results: [recommendation({})] },
    ]);
    expect(firstBudgetWith(answers, need)).toBe(15_000_000);
    expect(firstBudgetWith(answers, "tidak-ada")).toBeNull();
  });
});

describe("shortSpecs", () => {
  it("writes the configuration as a plain list and leaves the operating system out", () => {
    expect(shortSpecs("AMD Ryzen 5 3501U · 8 GB RAM · 256 GB · Windows 11")).toBe("AMD Ryzen 5 3501U, 8 GB RAM, 256 GB");
    expect(shortSpecs("Apple M5 · 16 GB RAM · 512 GB · macOS")).toBe("Apple M5, 16 GB RAM, 512 GB");
  });
});
