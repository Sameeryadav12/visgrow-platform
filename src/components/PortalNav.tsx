"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * The portal's own header, shown on every signed-in page.
 *
 * Separate from the marketing header on purpose. Someone who has already
 * bought does not need "See what the 14 days cover" — they need their
 * learning, their files and their next session. The learning tabs only
 * appear for things the student actually has, so nobody is shown a tab that
 * leads nowhere.
 */

type Flags = {
  accelerator?: boolean;
  academy?: boolean;
  courses?: boolean;
};

export default function PortalNav({
  name,
  accelerator,
  academy,
  courses,
}: { name: string } & Flags) {
  const pathname = usePathname();
  const firstName = name.split(" ")[0];

  const links = [
    { href: "/portal", label: "Overview", match: ["/portal"], exact: true },
    ...(accelerator
      ? [{ href: "/my-program", label: "Accelerator", match: ["/my-program"] }]
      : []),
    ...(academy
      ? [{ href: "/my-academy", label: "Academy", match: ["/my-academy"] }]
      : []),
    ...(courses
      ? [{ href: "/my-courses", label: "Short courses", match: ["/my-courses"] }]
      : []),
    { href: "/portal/orders", label: "Orders & invoices", match: ["/portal/orders"] },
    { href: "/portal/files", label: "My files", match: ["/portal/files"] },
    { href: "/portal/sessions", label: "My sessions", match: ["/portal/sessions"] },
    { href: "/portal/account", label: "Account", match: ["/portal/account"] },
  ];

  return (
    <header className="bg-brand-gradient text-white print:hidden">
      <div className="mx-auto flex max-w-[1000px] items-center justify-between gap-4 px-6 pt-5 lg:px-10">
        <Link href="/portal" aria-label="Visgrow, your portal" className="shrink-0">
          <Image
            src="/logo/PNG/visgrow-logo-white.png"
            alt="Visgrow"
            width={150}
            height={54}
            className="h-9 w-auto md:h-11"
            priority
          />
        </Link>
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/"
            className="hidden text-[13px] font-semibold text-white/80 hover:text-white sm:inline"
          >
            Visit website
          </Link>
          <span className="hidden text-[13px] text-white/80 sm:inline">{firstName}</span>
          <a
            href="/api/lms/logout"
            className="rounded-full border border-white/40 bg-white/15 px-4 py-2 text-[12.5px] font-bold transition-colors hover:bg-white/25"
          >
            Sign out
          </a>
        </div>
      </div>

      <nav aria-label="Your portal" className="mx-auto max-w-[1000px] px-6 lg:px-10">
        <ul className="flex gap-1 overflow-x-auto pt-5">
          {links.map((l) => {
            const on = l.exact
              ? pathname === l.href
              : l.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={on ? "page" : undefined}
                  className={`inline-block whitespace-nowrap rounded-t-[10px] px-5 py-3 text-[13.5px] font-bold transition-colors ${
                    on
                      ? "bg-brand-lavender text-brand-purple"
                      : "text-white/85 hover:bg-white/15"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
