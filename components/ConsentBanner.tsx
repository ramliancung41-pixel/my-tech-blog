"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "cab-consent-v1";

function hasAccepted() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasAccepted()) setVisible(true);
  }, []);

  useEffect(() => {
    const bar = barRef.current;
    if (!visible || !bar) return;
    const previous = document.body.style.paddingBottom;
    const observer = new ResizeObserver(() => {
      document.body.style.paddingBottom = `${bar.offsetHeight}px`;
    });
    observer.observe(bar);
    return () => {
      observer.disconnect();
      document.body.style.paddingBottom = previous;
    };
  }, [visible]);

  function accept() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ accepted: true, at: new Date().toISOString() }));
    } catch {
      // Storage can be unavailable in private modes; the banner still closes for this visit.
    }
    setVisible(false);
  }

  if (!visible) return null;

  const link =
    "font-medium text-zinc-100 underline decoration-zinc-500 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent";

  return (
    <div
      ref={barRef}
      role="region"
      aria-label="Cookie and terms notice"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-zinc-800 bg-zinc-900/90 backdrop-blur-md"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6">
        <p className="text-sm leading-6 text-zinc-300">
          We use cookies and updated terms to improve your experience. By continuing to use CodeAndBuild, you agree to
          our{" "}
          <Link href="/terms" className={link}>
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy-policy" className={link}>
            Privacy Policy
          </Link>
          .
        </p>
        <button
          type="button"
          onClick={accept}
          className="shrink-0 self-start rounded-full bg-zinc-100 px-5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:self-auto"
        >
          Accept &amp; Close
        </button>
      </div>
    </div>
  );
}
