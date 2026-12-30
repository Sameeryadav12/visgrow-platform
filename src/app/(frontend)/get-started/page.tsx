import type { Metadata } from "next";
import Link from "next/link";
import EnquiryForm from "@/components/EnquiryForm";
import { contact } from "@/lib/site-config";
import { getPageCopy, t } from "@/lib/page-copy";

export const metadata: Metadata = {
  title: "Get Started with Visgrow | Career Coaching & Internships",
  description:
    "Tell us which service you're interested in and we'll be in touch. Career Strategy & Gap Analysis, ongoing career coaching, hosted internships and Academy workshops.",
  alternates: { canonical: "/get-started" },
};

// ?program=... on a link preselects the service in the form.
const PRESELECT: Record<string, string> = {
  gap: "Career Strategy & Gap Analysis",
  coaching: "Career Coaching",
  internship: "Visgrow-Hosted Internship",
  academy: "Academy Workshops & Skills Development",
  unsure: "Not sure yet — I'd like to chat",
};

export default async function GetStartedPage({
  searchParams,
}: {
  searchParams: Promise<{ program?: string }>;
}) {
  const copy = await getPageCopy("/get-started");
  const { program } = await searchParams;
  const defaultType = program ? PRESELECT[program] : undefined;

  return (
    <>
      <section className="relative overflow-hidden bg-brand-gradient text-white">
        <div className="mx-auto max-w-[1240px] px-6 py-14 lg:px-10 lg:py-18">
          <nav aria-label="Breadcrumb" className="mb-5 text-[12.5px] font-semibold text-white/70">
            <Link href="/" className="hover:text-white">Home</Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <span className="text-white">Get started</span>
          </nav>
          <h1 className="mb-4 max-w-[720px] text-[clamp(30px,4.2vw,50px)] leading-[1.04]">
            {t(copy?.hero?.heading, "Let's get you moving.")}
          </h1>
          <p className="max-w-[560px] text-[16.5px] leading-[1.65] text-white/90">
            {t(
              copy?.hero?.body,
              "Tell us which service you're interested in and how to reach you. We'll get back to you personally to talk about your goals.",
            )}
          </p>
        </div>
      </section>

      <section className="bg-brand-lavender py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1180px] gap-10 px-6 lg:grid-cols-[1.3fr_0.7fr] lg:items-start lg:px-10">
          <EnquiryForm formName="Get Started form" defaultType={defaultType} />

          <aside className="flex flex-col gap-5">
            <div className="rounded-[18px] border border-[var(--color-line)] bg-white p-7">
              <h2 className="mb-4 text-[19px] text-[var(--color-ink)]">What happens next</h2>
              <ol className="flex flex-col gap-4">
                {[
                  "Send us your enquiry. It isn't a booking or a purchase, just the start of a conversation.",
                  "We get in touch personally to talk through your goals and find the right service.",
                  "We'll never push you into something that isn't right for you.",
                ].map((s, i) => (
                  <li key={s} className="flex gap-3 text-[13.5px] leading-relaxed text-brand-sub">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-lavender text-[11.5px] font-extrabold text-brand-purple">
                      {i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-[18px] border border-[var(--color-line)] bg-white p-7">
              <h2 className="mb-3 text-[19px] text-[var(--color-ink)]">Rather just talk?</h2>
              <p className="mb-4 text-[13.5px] leading-relaxed text-brand-sub">
                Completely fine. Call or email and skip the form entirely.
              </p>
              <a href={contact.phoneHref} className="block text-[15px] font-extrabold text-[var(--color-ink)] hover:text-brand-purple">
                {contact.phone}
              </a>
              <a href={`mailto:${contact.email}`} className="mt-1 block break-all text-[13.5px] text-brand-sub hover:text-brand-purple">
                {contact.email}
              </a>
            </div>

            <div className="rounded-[18px] border-2 border-dashed border-brand-purple/40 bg-white p-7">
              <h2 className="mb-3 text-[19px] text-[var(--color-ink)]">Not ready yet?</h2>
              <p className="mb-4 text-[13.5px] leading-relaxed text-brand-sub">
                Watch the free masterclass first, or try the free Job-Readiness Scorecard.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/masterclass"
                  className="inline-block rounded-[10px] bg-brand-lavender px-5 py-3 text-[13.5px] font-extrabold text-brand-purple transition-colors hover:bg-brand-purple hover:text-white"
                >
                  Free masterclass →
                </Link>
                <Link
                  href="/scorecard"
                  className="inline-block rounded-[10px] bg-brand-lavender px-5 py-3 text-[13.5px] font-extrabold text-brand-purple transition-colors hover:bg-brand-purple hover:text-white"
                >
                  Free scorecard →
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
