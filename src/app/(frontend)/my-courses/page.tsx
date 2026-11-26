import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentStudent } from "@/lib/lms-auth";
import { getStudentCourses } from "@/lib/short-courses";

export const metadata: Metadata = {
  title: "My courses | Visgrow",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function MyCoursesPage() {
  const student = await getCurrentStudent();
  if (!student) redirect("/sign-in");

  const courses = await getStudentCourses(student);

  return (
    <>
      <section className="bg-brand-gradient py-12 text-white lg:py-16">
        <div className="mx-auto max-w-[1000px] px-6 lg:px-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="mb-2 text-[12.5px] font-extrabold uppercase tracking-[2px] text-white/80">
                Visgrow Academy
              </p>
              <h1 className="text-[clamp(28px,3.8vw,44px)] leading-[1.05]">My courses</h1>
            </div>
            <Link
              href="/portal"
              className="rounded-full border border-white/40 bg-white/15 px-5 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-white/25"
            >
              ← Back to your portal
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-brand-lavender pb-20 pt-8">
        <div className="mx-auto max-w-[1000px] px-6 lg:px-10">
          {courses.length === 0 ? (
            <div className="rounded-[16px] bg-white p-8 text-center">
              <p className="mb-4 text-[15px] text-brand-sub">
                You don&apos;t have any short courses yet.
              </p>
              <Link
                href="/academy#short-courses"
                className="inline-block rounded-full bg-brand-gradient px-6 py-3 text-[14px] font-extrabold text-white"
              >
                See the courses
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {courses.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/my-courses/${c.slug}`}
                    className="flex items-center gap-4 rounded-[16px] border-2 border-[var(--color-line)] bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-brand-purple"
                  >
                    <span className="flex flex-1 flex-col">
                      <span className="text-[16px] font-extrabold text-[var(--color-ink)]">{c.title}</span>
                      {c.tagline && (
                        <span className="mt-0.5 text-[13px] leading-snug text-brand-sub">{c.tagline}</span>
                      )}
                    </span>
                    <span aria-hidden="true" className="shrink-0 text-[16px] font-bold text-brand-purple">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
