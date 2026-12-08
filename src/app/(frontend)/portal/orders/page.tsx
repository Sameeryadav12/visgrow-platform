import type { Metadata } from "next";
import Link from "next/link";
import { getPayload } from "payload";
import config from "@payload-config";
import { requireStudent } from "@/lib/lms-auth";
import { formatDay } from "@/lib/portal";
import type { Payment } from "@/payload-types";

export const metadata: Metadata = {
  title: "Orders & invoices | Visgrow",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

const STATUS: Record<string, { label: string; cls: string }> = {
  paid: { label: "Paid", cls: "bg-[#e8f8f0] text-[#13804f]" },
  refunded: { label: "Refunded", cls: "bg-brand-lavender text-brand-purple" },
  partially_refunded: { label: "Part refunded", cls: "bg-brand-lavender text-brand-purple" },
  failed: { label: "Failed", cls: "bg-[#fff5f7] text-brand-pink" },
  disputed: { label: "Under review", cls: "bg-[#fff4e5] text-[#a15c00]" },
};

/**
 * Everything this customer has paid for, with a tax invoice for each.
 *
 * Found by their customer record, and also by the email they paid with, so a
 * payment still shows up if it was ever recorded before the account existed.
 */
export default async function OrdersPage() {
  const student = await requireStudent();
  let orders: Payment[] = [];
  try {
    const payload = await getPayload({ config });
    const res = await payload.find({
      collection: "payments",
      where: {
        or: [
          { student: { equals: student.id } },
          { customerEmail: { equals: student.email.toLowerCase() } },
        ],
      },
      sort: "-paidAt",
      limit: 100,
      depth: 0,
    });
    orders = res.docs as Payment[];
  } catch {
    orders = [];
  }

  return (
    <div className="mx-auto max-w-[1000px] px-6 py-10 lg:px-10 lg:py-14">
      <h1 className="mb-2 text-[clamp(26px,3.4vw,38px)] leading-[1.1] text-[var(--color-ink)]">
        Orders &amp; invoices
      </h1>
      <p className="mb-9 max-w-[560px] text-[15.5px] leading-[1.65] text-brand-sub">
        Everything you&apos;ve paid for, with a tax invoice you can download for each.
      </p>

      {orders.length === 0 ? (
        <section className="rounded-[16px] border border-[var(--color-line)] bg-white p-8">
          <p className="mb-4 text-[15px] leading-relaxed text-brand-sub">
            No payments recorded against your account yet. If you&apos;ve paid for something and it
            isn&apos;t here, tell us and we&apos;ll sort it today.
          </p>
          <a href="tel:1300891365" className="text-[14px] font-extrabold text-brand-purple underline underline-offset-4">
            Call 1300 891 365
          </a>
        </section>
      ) : (
        <ul className="grid gap-4">
          {orders.map((o) => {
            const st = STATUS[o.status ?? "paid"] ?? STATUS.paid;
            return (
              <li
                key={o.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-[var(--color-line)] bg-white p-6"
              >
                <div className="min-w-0">
                  <p className="text-[16px] font-extrabold leading-snug text-[var(--color-ink)]">
                    {o.programName || "Visgrow order"}
                  </p>
                  <p className="mt-1 text-[13.5px] text-brand-sub">
                    {o.paidAt ? formatDay(o.paidAt) : "Date not recorded"} · {o.amountFormatted ?? ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider ${st.cls}`}>
                    {st.label}
                  </span>
                  <a
                    href={`/api/portal/invoice/${o.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-brand-gradient px-5 py-2.5 text-[13px] font-extrabold text-white"
                  >
                    Invoice &amp; receipt
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-8 text-[13.5px] leading-relaxed text-brand-sub">
        Need a refund or a corrected invoice? See our{" "}
        <Link href="/refund-policy" className="font-semibold text-brand-purple underline underline-offset-2">
          Refund Policy
        </Link>{" "}
        or email{" "}
        <a href="mailto:admin@visgrow.com.au" className="font-semibold text-brand-purple underline underline-offset-2">
          admin@visgrow.com.au
        </a>
        .
      </p>
    </div>
  );
}
