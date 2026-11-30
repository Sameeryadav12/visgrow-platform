import type { Student } from "@/payload-types";

/**
 * Progress through Academy modules and short-course lessons.
 *
 * One JSON field holds all of it: { "academy": [1, 2], "course:free-comms": [1] }.
 * The Accelerator keeps its own completedDays because it predates this.
 */

export type Progress = Record<string, number[]>;

export const academyKey = "academy";
export const courseKey = (slug: string) => `course:${slug}`;

export function getProgress(student: Student): Progress {
  const raw = student.learningProgress;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Progress = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (Array.isArray(v)) {
      out[k] = v.filter((n): n is number => Number.isInteger(n));
    }
  }
  return out;
}

export function doneIn(student: Student, key: string): Set<number> {
  return new Set(getProgress(student)[key] ?? []);
}
