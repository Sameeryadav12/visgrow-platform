"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { mainNav } from "@/lib/nav-data";

export type NavItem = {
  label: string;
  href: string;
  children?: { label: string; href: string }[] | null;
};

export default function Header({
  nav,
  ctaLabel = "Let's Chat",
  ctaHref = "/get-started",
  phone = "1300 891 365",
}: {
  nav?: NavItem[];
  ctaLabel?: string;
  ctaHref?: string;
  phone?: string;
} = {}) {
  // Menu comes from the CMS when it's been set up; otherwise use the
  // built-in structure so the site is never left without navigation.
  const menu: NavItem[] = nav?.length ? nav : mainNav;
  const phoneHref = `tel:${phone.replace(/\s/g, "")}`;

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  // Which group is expanded in the phone menu. One at a time keeps it short.
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock background scroll while the mobile drawer is open.
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  // Escape closes the phone menu (keyboards, switch devices, tablets).
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  // Close the drawer when the viewport grows to desktop.
  useEffect(() => {
    // Must match the `xl:` breakpoint the desktop nav uses, or the drawer
    // closes at a width where the desktop bar hasn't appeared yet and the
    // page is left with no navigation at all.
    const mq = window.matchMedia("(min-width: 1280px)");
    const onChange = () => mq.matches && setMobileOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const openWithDelay = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(label);
  };

  const closeWithDelay = () => {
    closeTimer.current = setTimeout(() => setOpenMenu(null), 150);
  };

  return (
    <header
      className={`sticky top-0 z-[100] w-full transition-shadow duration-300 bg-white/95 backdrop-blur ${
        scrolled ? "shadow-[0_4px_24px_rgba(36,26,51,0.08)]" : ""
      }`}
    >
      <div className="h-[3px] bg-brand-gradient" />
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-6 py-3 lg:px-8">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <Image
            src="/logo/PNG/visgrow-logo-primary.png"
            alt="Visgrow"
            width={168}
            height={60}
            className="h-11 w-auto md:h-14 xl:h-[60px]"
            priority
          />
        </Link>

        <nav className="hidden xl:flex items-center gap-0.5">
          {menu.map((item) => (
            <div
              key={item.label}
              className="relative"
              onMouseEnter={() => item.children && openWithDelay(item.label)}
              onMouseLeave={() => item.children && closeWithDelay()}
            >
              <Link
                href={item.href}
                className="flex items-center gap-1 whitespace-nowrap px-3 py-2 text-[14.5px] font-semibold text-[var(--color-ink)] transition-colors hover:text-brand-purple rounded-full"
              >
                {item.label}
                {item.children && (
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 10 6"
                    className={`transition-transform duration-200 ${
                      openMenu === item.label ? "rotate-180" : ""
                    }`}
                  >
                    <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </Link>

              {item.children && openMenu === item.label && (
                <div
                  className="absolute left-0 top-full pt-2 w-[300px] animate-[fadeIn_.15s_ease]"
                  onMouseEnter={() => openWithDelay(item.label)}
                  onMouseLeave={() => closeWithDelay()}
                >
                  <div className="rounded-2xl border border-[var(--color-line)] bg-white p-2 shadow-[0_20px_50px_rgba(36,26,51,0.14)]">
                    {item.children.map((child) => (
                      <Link
                        key={child.label}
                        href={child.href}
                        className="block rounded-xl px-4 py-2.5 text-[14px] font-medium text-[var(--color-ink)] hover:bg-brand-lavender hover:text-brand-purple transition-colors"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="hidden xl:flex items-center gap-3">
          {/* Existing customers only. Deliberately a quiet text link, not a
              button: the header's job is to convert strangers, and a prominent
              "Sign in" makes a first-time visitor feel they're in the wrong
              place. People who already paid will look for it, and find it. */}
          <Link
            href="/sign-in"
            className="whitespace-nowrap text-[13.5px] font-semibold text-brand-sub transition-colors hover:text-brand-purple"
          >
            Sign in
          </Link>
          <Link
            href="/contact"
            className="whitespace-nowrap rounded-full px-5 py-2.5 text-[14px] font-bold text-[var(--color-ink)] border-2 border-[var(--color-line)] hover:border-brand-purple transition-colors"
          >
            Contact
          </Link>
          <Link
            href={ctaHref}
            className="whitespace-nowrap rounded-full bg-brand-gradient px-6 py-2.5 text-[14px] font-bold text-white shadow-[0_8px_20px_rgba(105,24,220,0.28)] transition-transform hover:-translate-y-0.5"
          >
            {ctaLabel}
          </Link>
        </div>

        <button
          className="xl:hidden -mr-2 flex h-11 w-11 flex-col items-center justify-center gap-1.5"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          <span className={`block h-0.5 w-6 bg-[var(--color-ink)] transition-transform ${mobileOpen ? "translate-y-2 rotate-45" : ""}`} />
          <span className={`block h-0.5 w-6 bg-[var(--color-ink)] transition-opacity ${mobileOpen ? "opacity-0" : ""}`} />
          <span className={`block h-0.5 w-6 bg-[var(--color-ink)] transition-transform ${mobileOpen ? "-translate-y-2 -rotate-45" : ""}`} />
        </button>
      </div>

      {mobileOpen && (
        <div className="xl:hidden flex max-h-[calc(100dvh-76px)] flex-col border-t border-[var(--color-line)] bg-white">
          <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-2">
            {menu.map((item) => {
              const expanded = mobileGroup === item.label;
              return (
                <div key={item.label} className="border-b border-[var(--color-line)]">
                  {item.children ? (
                    <>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => setMobileGroup(expanded ? null : item.label)}
                        className="flex min-h-[52px] w-full items-center justify-between text-left text-[16px] font-bold text-[var(--color-ink)]"
                      >
                        {item.label}
                        <span aria-hidden="true" className={`text-[13px] transition-transform ${expanded ? "rotate-180" : ""}`}>▾</span>
                      </button>
                      {expanded && (
                        <div className="mb-3 ml-1 flex flex-col border-l-2 border-[var(--color-line)] pl-3">
                          <Link
                            href={item.href}
                            className="block min-h-[44px] py-3 text-[14.5px] font-bold text-brand-purple"
                            onClick={() => setMobileOpen(false)}
                          >
                            {item.label} overview
                          </Link>
                          {item.children.map((child) => (
                            <Link
                              key={child.label}
                              href={child.href}
                              className="block min-h-[44px] py-3 text-[14.5px] text-brand-sub"
                              onClick={() => setMobileOpen(false)}
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <Link
                      href={item.href}
                      className="flex min-h-[52px] items-center text-[16px] font-bold text-[var(--color-ink)]"
                      onClick={() => setMobileOpen(false)}
                    >
                      {item.label}
                    </Link>
                  )}
                </div>
              );
            })}
            <Link
              href="/contact"
              className="flex min-h-[52px] items-center border-b border-[var(--color-line)] text-[16px] font-bold text-[var(--color-ink)]"
              onClick={() => setMobileOpen(false)}
            >
              Contact
            </Link>
            <Link
              href="/sign-in"
              className="flex min-h-[52px] items-center text-[16px] font-bold text-[var(--color-ink)]"
              onClick={() => setMobileOpen(false)}
            >
              Sign in
            </Link>
          </div>

          {/* Always visible, so the main action never needs a long scroll. */}
          <div className="flex flex-col gap-2.5 border-t border-[var(--color-line)] bg-white px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
            <Link
              href={ctaHref}
              className="block rounded-full bg-brand-gradient px-6 py-3.5 text-center text-[14.5px] font-bold text-white"
              onClick={() => setMobileOpen(false)}
            >
              {ctaLabel}
            </Link>
            <a
              href={phoneHref}
              className="block rounded-full border-2 border-[var(--color-line)] px-6 py-3 text-center text-[14.5px] font-bold text-[var(--color-ink)]"
            >
              Call {phone}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
