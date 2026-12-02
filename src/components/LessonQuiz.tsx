"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Q = { question: string; options: string[] };
type Result = { correct: boolean; rightIndex: number; explanation: string };

/**
 * A short quiz at the end of a lesson. The questions arrive without answers;
 * marking happens on the server.
 */
export default function LessonQuiz({
  courseSlug,
  number,
  questions,
  alreadyPassed,
  passPercent,
}: {
  courseSlug: string;
  number: number;
  questions: Q[];
  alreadyPassed: boolean;
  passPercent: number;
}) {
  const router = useRouter();
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [outcome, setOutcome] = useState<{ score: number; total: number; passed: boolean; results: Result[] } | null>(null);

  const allAnswered = answers.every((a) => a !== null);

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/lms/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug, number, answers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "failed");
      setOutcome(data);
      if (data.passed) router.refresh();
    } catch {
      setError("Couldn't mark that. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const retry = () => {
    setOutcome(null);
    setAnswers(questions.map(() => null));
  };

  if (alreadyPassed && !outcome) {
    return (
      <section className="mt-6 rounded-[18px] bg-white p-7 lg:p-8">
        <h2 className="mb-2 text-[22px] text-[var(--color-ink)]">Quiz</h2>
        <p className="text-[14.5px] font-semibold text-[#13804f]">✓ You passed this quiz.</p>
      </section>
    );
  }

  return (
    <section className="mt-6 rounded-[18px] bg-white p-7 lg:p-8">
      <h2 className="mb-1 text-[22px] text-[var(--color-ink)]">Check what you learned</h2>
      <p className="mb-6 text-[14px] text-brand-sub">
        {questions.length} question{questions.length === 1 ? "" : "s"}. You need {passPercent}% to pass, and you can try again.
      </p>

      <ol className="flex flex-col gap-7">
        {questions.map((q, qi) => {
          const r = outcome?.results[qi];
          return (
            <li key={qi}>
              <p className="mb-3 text-[15.5px] font-extrabold text-[var(--color-ink)]">
                {qi + 1}. {q.question}
              </p>
              <div className="flex flex-col gap-2">
                {q.options.map((o, oi) => {
                  const chosen = answers[qi] === oi;
                  const showRight = outcome && r && oi === r.rightIndex;
                  const showWrong = outcome && r && chosen && !r.correct;
                  return (
                    <label
                      key={oi}
                      className={`flex cursor-pointer items-start gap-3 rounded-[10px] border-[1.5px] px-4 py-3 text-[14.5px] transition-colors ${
                        showRight
                          ? "border-[#1cae6f] bg-[#e8f8f0]"
                          : showWrong
                            ? "border-brand-pink bg-[#fff5f7]"
                            : chosen
                              ? "border-brand-purple bg-brand-lavender"
                              : "border-[var(--color-line)] hover:border-brand-purple"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q${qi}`}
                        checked={chosen}
                        disabled={Boolean(outcome)}
                        onChange={() => setAnswers((a) => a.map((v, i) => (i === qi ? oi : v)))}
                        className="mt-1"
                      />
                      <span>{o}</span>
                    </label>
                  );
                })}
              </div>
              {r && r.explanation && (
                <p className="mt-2 text-[13px] leading-relaxed text-brand-sub">{r.explanation}</p>
              )}
            </li>
          );
        })}
      </ol>

      {outcome ? (
        <div className="mt-7">
          <p className={`mb-3 text-[16px] font-extrabold ${outcome.passed ? "text-[#13804f]" : "text-brand-pink"}`}>
            {outcome.passed
              ? `Passed. ${outcome.score} of ${outcome.total} correct.`
              : `${outcome.score} of ${outcome.total} correct. Have another go.`}
          </p>
          {!outcome.passed && (
            <button
              onClick={retry}
              className="rounded-full bg-brand-gradient px-7 py-3 text-[14px] font-extrabold text-white"
            >
              Try again
            </button>
          )}
        </div>
      ) : (
        <button
          onClick={submit}
          disabled={!allAnswered || busy}
          className="mt-7 rounded-full bg-brand-gradient px-8 py-3.5 text-[15px] font-extrabold text-white disabled:opacity-50"
        >
          {busy ? "Marking…" : "Submit answers"}
        </button>
      )}
      {error && <p className="mt-3 text-[13px] font-semibold text-brand-pink">{error}</p>}
    </section>
  );
}
