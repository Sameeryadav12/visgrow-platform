"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Floating helpers, bottom-left:
 *  - "Back to top" once the page is scrolled.
 *  - "Back" after an on-page jump (e.g. "See what's included"), which returns
 *    the visitor to exactly where they clicked.
 *
 * It also owns on-page (#hash) link clicks. Next's own handling only scrolls
 * the first time: once the URL already holds the hash, later clicks on the
 * same link do nothing. Handling them here makes every such button work
 * every time, on every page.
 */
export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [origin, setOrigin] = useState<number | null>(null);

  // Where the jump started, and whether the page has since moved away from it.
  // The button must only disappear once they are back near the start AFTER
  // having left it — otherwise the first scroll tick of the jump itself
  // (still near the start) would hide it immediately.
  const originRef = useRef<number | null>(null);
  const leftRef = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 600);
      const o = originRef.current;
      if (o === null) return;
      const d = Math.abs(window.scrollY - o);
      if (d >= 300) leftRef.current = true;
      else if (leftRef.current && d < 120) {
        originRef.current = null;
        leftRef.current = false;
        setOrigin(null);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
      if (url.search !== window.location.search || !url.hash || url.hash.length < 2) return;
      const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!el) return;

      // preventDefault makes Next's Link skip its own (first-click-only)
      // handling, while menu-closing onClick handlers still run.
      e.preventDefault();
      const from = window.scrollY;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      try {
        window.history.replaceState(window.history.state, "", url.hash);
      } catch {
        /* ignore */
      }
      // Only offer "Back" when the jump actually moved them somewhere else.
      // (Measured from the target's page position, since smooth scrolling
      // has barely started at this point.)
      const targetTop = el.getBoundingClientRect().top + window.scrollY;
      if (Math.abs(targetTop - from) > 300) {
        originRef.current = from;
        leftRef.current = false;
        setOrigin(from);
      }
    };
    document.addEventListener("click", onClick, true);

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  const goBack = () => {
    if (origin === null) return;
    window.scrollTo({ top: origin, behavior: "smooth" });
    originRef.current = null;
    leftRef.current = false;
    setOrigin(null);
  };

  // One stack for both buttons. They used to be positioned separately, and the
  // "raise above the sticky bar" rule moved both to the same spot, so they
  // sat on top of each other.
  return (
    <div className="floating-el pointer-events-none fixed bottom-6 left-6 z-[90] flex flex-col items-start gap-3">
      {origin !== null && (
        <button
          onClick={goBack}
          aria-label="Back to where you were"
          className="pointer-events-auto flex items-center gap-2 rounded-full bg-brand-purple px-5 py-3 text-[13.5px] font-extrabold text-white shadow-[0_10px_28px_rgba(36,26,51,0.28)] transition-all hover:-translate-y-1 animate-[fadeIn_.2s_ease]"
        >
          <span aria-hidden="true">←</span> Back
        </button>
      )}
      {visible && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-purple border-2 border-[var(--color-line)] shadow-[0_10px_28px_rgba(36,26,51,0.16)] transition-all hover:-translate-y-1 hover:border-brand-purple animate-[fadeIn_.2s_ease]"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 13V3M8 3L3 8M8 3l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </div>
  );
}
