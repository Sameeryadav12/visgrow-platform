import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentStudent } from "@/lib/lms-auth";
import { getPublishedCourse, hasCourse } from "@/lib/short-courses";
import { finishedKey, getProgress } from "@/lib/progress";
import PrintButton from "@/components/PrintButton";

export const metadata: Metadata = {
  title: "Your certificate | Visgrow",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * A certificate for a finished course.
 *
 * Only issued once every lesson (and every quiz) is done, which the progress
 * route records. Anyone who hasn't finished is sent back to the course.
 */
export default async function CertificatePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const student = await getCurrentStudent();
  if (!student) redirect("/sign-in");

  const course = await getPublishedCourse((await params).slug);
  if (!course) notFound();
  if (!hasCourse(student, course)) redirect("/my-courses");
  if (course.certificate === false) redirect(`/my-courses/${course.slug}`);

  const finished = getProgress(student)[finishedKey(course.slug ?? "")]?.[0];
  if (!finished) redirect(`/my-courses/${course.slug}`);

  const when = new Date(finished * 1000);
  const dateText = when.toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Australia/Adelaide",
  });
  const ymd = when.toISOString().slice(0, 10).replace(/-/g, "");
  const certId = `VG-${course.id}-${student.id}-${ymd}`;

  return (
    <div className="mx-auto max-w-[1000px] px-6 py-10 lg:px-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/my-courses" className="text-[13.5px] font-bold text-brand-purple hover:underline">
          ← My courses
        </Link>
        <PrintButton />
      </div>

      <div className="rounded-[8px] bg-brand-gradient p-[10px] shadow-[0_20px_50px_rgba(105,24,220,0.2)] print:shadow-none">
        <div className="flex flex-col items-center rounded-[4px] bg-white px-8 py-14 text-center sm:px-16">
          <Image
            src="/logo/PNG/visgrow-logo-primary.png"
            alt="Visgrow"
            width={190}
            height={68}
            className="mb-8 h-14 w-auto"
          />
          <p className="mb-3 text-[12.5px] font-extrabold uppercase tracking-[4px] text-brand-pink">
            Certificate of completion
          </p>
          <p className="mb-2 text-[15px] text-brand-sub">This certifies that</p>
          <h1
            className="mb-4 text-[clamp(34px,6vw,56px)] leading-[1.05] text-[var(--color-ink)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {student.name}
          </h1>
          <p className="mb-2 text-[15px] text-brand-sub">has successfully completed</p>
          <h2 className="mb-8 max-w-[640px] text-[clamp(22px,3.4vw,34px)] leading-[1.15] text-brand-purple">
            {course.title}
          </h2>
          <p className="mb-1 text-[15px] font-semibold text-[var(--color-ink)]">{dateText}</p>
          <p className="mb-10 text-[12px] text-brand-sub">Certificate ID {certId}</p>

          <div className="w-[240px] border-t-2 border-[var(--color-ink)] pt-2">
            <p className="text-[14px] font-extrabold text-[var(--color-ink)]">Mustafa Kadir</p>
            <p className="text-[12px] text-brand-sub">Visgrow Academy, Adelaide</p>
          </div>
        </div>
      </div>
    </div>
  );
}
