import Link from "next/link";
import type { ShortCourse } from "@/payload-types";

/**
 * The short courses on the Academy page.
 *
 * Renders nothing when there are no published courses, so the page is
 * unchanged until Mustafa adds one in the admin.
 */
export default function ShortCoursesSection({ courses }: { courses: ShortCourse[] }) {
  if (!courses.length) return null;

  return (
    <section id="short-courses" className="scroll-mt-24 bg-white py-24 reveal" aria-labelledby="ac-courses">
      <div className="mx-auto max-w-[1240px] px-6 lg:px-10">
        <div className="mb-12 max-w-[680px]">
          <span className="mb-3 block text-[13px] font-extrabold uppercase tracking-[2px] text-brand-pink">
            Short courses
          </span>
          <h2 id="ac-courses" className="mb-4 text-[clamp(30px,3.8vw,46px)] text-[var(--color-ink)]">
            Learn one skill at a time.
          </h2>
          <p className="text-[16px] leading-[1.7] text-brand-sub">
            Self-paced soft-skills courses you can take on their own. Watch,
            practise, and use it at work the same week.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.slice(0, 6).map((c) => (
            <article
              key={c.id}
              className="flex flex-col rounded-[20px] border-2 border-[var(--color-line)] bg-white p-7 card-lift"
            >
              <span
                className={`mb-4 inline-block self-start rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider ${
                  c.isFree ? "bg-[#e8f8f0] text-[#13804f]" : "bg-brand-lavender text-brand-purple"
                }`}
              >
                {c.isFree ? "Free" : (c.price || "").trim() || "Course"}
              </span>
              <h3 className="mb-2 text-[21px] leading-snug text-[var(--color-ink)]">{c.title}</h3>
              {c.tagline && (
                <p className="mb-4 text-[14px] leading-[1.6] text-brand-sub">{c.tagline}</p>
              )}
              <p className="mb-6 mt-auto text-[12.5px] font-semibold text-brand-sub">
                {[c.duration, c.lessons?.length ? `${c.lessons.length} lesson${c.lessons.length === 1 ? "" : "s"}` : ""]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <Link
                href={`/academy/courses/${c.slug}`}
                className="rounded-[10px] bg-brand-lavender py-3.5 text-center text-[13.5px] font-extrabold text-brand-purple transition-colors hover:bg-brand-purple hover:text-white"
              >
                See the course →
              </Link>
            </article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/catalogue#skills"
            className="inline-block rounded-full bg-brand-gradient px-9 py-4 text-[15px] font-extrabold text-white shadow-[0_14px_34px_rgba(105,24,220,0.25)] transition-transform hover:-translate-y-1"
          >
            See the full catalogue ({courses.length}) →
          </Link>
          <p className="mt-3 text-[13px] font-semibold text-brand-sub">Buy 5 courses, get 1 free.</p>
        </div>
      </div>
    </section>
  );
}
