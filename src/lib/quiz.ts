import type { ShortCourse } from "@/payload-types";

/** The share of questions a student must get right to pass. */
export const QUIZ_PASS = 0.7;

type Lesson = NonNullable<ShortCourse["lessons"]>[number];

/** Questions with at least two answers and one marked right. Anything else is ignored. */
export function usableQuestions(lesson: Lesson) {
  return (lesson.quiz ?? []).filter(
    (q) =>
      q.question &&
      (q.options ?? []).length >= 2 &&
      (q.options ?? []).some((o) => o.correct),
  );
}

/** Marks answers on the server. `answers[i]` is the chosen option index for question i. */
export function markQuiz(lesson: Lesson, answers: unknown) {
  const qs = usableQuestions(lesson);
  const picked = Array.isArray(answers) ? answers : [];
  const results = qs.map((q, i) => {
    const opts = q.options ?? [];
    const right = opts.findIndex((o) => o.correct);
    const chosen = Number(picked[i]);
    return {
      correct: chosen === right,
      rightIndex: right,
      explanation: q.explanation ?? "",
    };
  });
  const score = results.filter((r) => r.correct).length;
  const total = qs.length;
  return { results, score, total, passed: total === 0 || score / total >= QUIZ_PASS };
}
