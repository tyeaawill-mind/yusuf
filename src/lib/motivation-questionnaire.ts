export type DriverId = "achievement" | "novelty" | "social" | "purpose" | "routine";
export type BalanceId = "rest" | "movement" | "impulse";
export type DimensionId = DriverId | BalanceId;

export type Question = { id: string; dimension: DimensionId; text: string; reversed?: boolean };

export const DRIVERS: { id: DriverId; label: string; description: string; healthyBoost: string }[] = [
  { id: "achievement", label: "Achievement", description: "Energised by visible progress, completion and mastery.", healthyBoost: "Break work into small finishable steps and tick each one off; review wins weekly." },
  { id: "novelty", label: "Novelty", description: "Energised by new ideas, places, skills and variety.", healthyBoost: "Rotate how you do routine work, learn one new thing a week, and put novelty after effort, not instead of it." },
  { id: "social", label: "Connection", description: "Energised by recognition, belonging and shared effort.", healthyBoost: "Work alongside someone, share progress with a trusted person, and give recognition as well as receive it." },
  { id: "purpose", label: "Purpose", description: "Energised by meaning, faith, values and helping others.", healthyBoost: "Link each task to the reason behind it, and begin work with intention and gratitude." },
  { id: "routine", label: "Stability", description: "Energised by calm order, predictability and comfort.", healthyBoost: "Anchor goals to fixed daily times and protect a steady routine from interruptions." },
];

export const BALANCE: { id: BalanceId; label: string; goodWhenHigh: boolean; advice: string }[] = [
  { id: "rest", label: "Rest and sleep", goodWhenHigh: true, advice: "Steady sleep restores natural motivation; keep regular sleep and wake times." },
  { id: "movement", label: "Movement and daylight", goodWhenHigh: true, advice: "Daily walking, exercise and morning daylight lift mood and drive naturally." },
  { id: "impulse", label: "Quick-reward pull", goodWhenHigh: false, advice: "Cut endless scrolling and instant rewards; earn small treats after real effort." },
];

export const QUESTIONS: Question[] = [
  { id: "a1", dimension: "achievement", text: "Finishing a task gives me a strong sense of satisfaction." },
  { id: "a2", dimension: "achievement", text: "I like tracking my progress with numbers, lists or streaks." },
  { id: "n1", dimension: "novelty", text: "I get excited by trying something I have never done before." },
  { id: "n2", dimension: "novelty", text: "Repeating the same work for days drains my energy quickly." },
  { id: "s1", dimension: "social", text: "Praise or recognition from others pushes me to do more." },
  { id: "s2", dimension: "social", text: "I work better when other people are involved or watching my progress." },
  { id: "p1", dimension: "purpose", text: "I stay motivated when I know a task serves a bigger meaning or value." },
  { id: "p2", dimension: "purpose", text: "Helping others or pleasing God matters more to me than personal reward." },
  { id: "r1", dimension: "routine", text: "I feel best when my day follows a predictable plan." },
  { id: "r2", dimension: "routine", text: "Sudden changes to my plans make it hard to get going.", },
  { id: "b1", dimension: "rest", text: "I usually sleep well and wake up rested." },
  { id: "b2", dimension: "movement", text: "I move my body or get outdoor daylight most days." },
  { id: "b3", dimension: "impulse", text: "I often reach for my phone, snacks or quick entertainment when work feels hard." },
  { id: "b4", dimension: "impulse", text: "I can delay a small reward now for a bigger one later.", reversed: true },
];

export const SCALE = [
  { value: 1, label: "Strongly disagree" },
  { value: 2, label: "Disagree" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Agree" },
  { value: 5, label: "Strongly agree" },
] as const;

export type Answers = Record<string, number>;
export type Scores = Record<DimensionId, number>;

/** Each dimension is scored 0–100 from the average of its answered items (1–5, reversed items flipped). */
export function scoreAnswers(answers: Answers): { scores: Scores; primaryDriver: DriverId } {
  const totals = new Map<DimensionId, { sum: number; n: number }>();
  for (const q of QUESTIONS) {
    const raw = answers[q.id];
    if (typeof raw !== "number" || raw < 1 || raw > 5) continue;
    const value = q.reversed ? 6 - raw : raw;
    const t = totals.get(q.dimension) ?? { sum: 0, n: 0 };
    totals.set(q.dimension, { sum: t.sum + value, n: t.n + 1 });
  }
  const dims: DimensionId[] = [...DRIVERS.map((d) => d.id), ...BALANCE.map((b) => b.id)];
  const scores = {} as Scores;
  for (const d of dims) {
    const t = totals.get(d);
    scores[d] = t && t.n > 0 ? Math.round(((t.sum / t.n - 1) / 4) * 100) : 0;
  }
  let primaryDriver: DriverId = "achievement";
  for (const d of DRIVERS) if (scores[d.id] > scores[primaryDriver]) primaryDriver = d.id;
  return { scores, primaryDriver };
}

export function isComplete(answers: Answers): boolean {
  return QUESTIONS.every((q) => typeof answers[q.id] === "number");
}

/** Short guidance for the assistant: healthy, consent-based motivation only. */
export function motivationGuidance(scores: Scores, primaryDriver: DriverId): string {
  const driver = DRIVERS.find((d) => d.id === primaryDriver);
  const ranked = [...DRIVERS].sort((a, b) => scores[b.id] - scores[a.id]).map((d) => `${d.label} ${scores[d.id]}`);
  const concerns = BALANCE.filter((b) => (b.goodWhenHigh ? scores[b.id] < 50 : scores[b.id] >= 60)).map((b) => b.advice);
  return [
    `Main motivation style: ${driver?.label ?? primaryDriver}. Driver scores: ${ranked.join(", ")}.`,
    `Healthy boost that suits them: ${driver?.healthyBoost ?? ""}`,
    concerns.length ? `Balance areas to gently support: ${concerns.join(" ")}` : "Rest, movement and impulse balance look healthy.",
  ].join("\n");
}
