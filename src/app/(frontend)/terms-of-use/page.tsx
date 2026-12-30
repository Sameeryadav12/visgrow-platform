import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { termsSections } from "@/content/legal/terms";

export const metadata: Metadata = {
  title: "Terms & Conditions | Visgrow",
  description:
    "The terms that apply when you use the Visgrow website or enquire about a Visgrow service, including pricing, refunds and our position on outcomes.",
  alternates: { canonical: "/terms-of-use" },
  robots: { index: false, follow: true },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      updated="28 December 2026"
      intro="These terms apply when you use this website or engage a Visgrow service."
      pending={[]}
      sections={termsSections}
    />
  );
}
