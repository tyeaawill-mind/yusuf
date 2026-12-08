import { describe, expect, it } from "vitest";
import { QUESTIONS, isComplete, scoreAnswers } from "./motivation-questionnaire";

const all = (v: number) => Object.fromEntries(QUESTIONS.map((q) => [q.id, v]));

describe("motivation questionnaire scoring", () => {
  it("scores a dimension 100 when all its items are strongly agreed", () => {
    const { scores } = scoreAnswers({ ...all(1), a1: 5, a2: 5 });
    expect(scores.achievement).toBe(100);
    expect(scores.novelty).toBe(0);
  });

  it("picks the highest-scoring driver as the main style", () => {
    expect(scoreAnswers({ ...all(2), p1: 5, p2: 4 }).primaryDriver).toBe("purpose");
  });

  it("flips reversed items so self-control lowers the quick-reward pull", () => {
    const { scores } = scoreAnswers({ ...all(3), b3: 1, b4: 5 });
    expect(scores.impulse).toBe(0);
  });

  it("is complete only when every question is answered", () => {
    expect(isComplete(all(3))).toBe(true);
    const { a1: _skip, ...partial } = all(3);
    expect(isComplete(partial)).toBe(false);
  });
});
