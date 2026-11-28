"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { TranslateSelect } from "@/components/TranslateSelect";
import { site, siteNav } from "@/lib/site";

function isActive(pathname: string, href: string) {
  if (href.startsWith("http")) return false;
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-[#08090D]/80 backdrop-blur-md">
      <div className="top-hairline h-px w-full" aria-hidden="true" />
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:text-foreground"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2.5 font-semibold tracking-tight text-foreground transition-opacity hover:opacity-90"
          onClick={() => setOpen(false)}
        >
          <Image
            src="/images/logo.png"
            alt="CodeAndBuild Logo"
            width={221}
            height={184}
            sizes="40px"
            className="h-8 w-auto shrink-0 bg-transparent object-contain"
          />
          <span className="truncate">{site.name}</span>
        </Link>
        <div className="flex items-center gap-2">
          <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
            {siteNav.map((item) => {
              const active = isActive(pathname, item.href);
              const className = `relative whitespace-nowrap rounded-lg px-3 py-1.5 text-sm transition-colors ${
                active
                  ? "font-medium text-foreground after:absolute after:inset-x-3 after:-bottom-2 after:h-px after:bg-gradient-to-r after:from-[#3B82F6] after:to-[#8B5CF6]"
                  : "text-muted hover:bg-surface/80 hover:text-foreground"
              }`;

              if (item.href.startsWith("http")) {
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    className={className}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={className}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <TranslateSelect />
          <button
            type="button"
            className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-surface lg:hidden"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      <nav
        id="site-menu"
        aria-label="Mobile"
        className={`border-t border-border px-4 py-3 lg:hidden ${open ? "block" : "hidden"}`}
      >
        <ul className="mx-auto flex w-full max-w-6xl flex-col gap-1">
          {siteNav.map((item) => {
            const active = isActive(pathname, item.href);
            const className = `block rounded-lg px-3 py-2 text-sm transition-colors ${
              active
                ? "bg-surface font-medium text-foreground"
                : "text-muted hover:bg-surface/80 hover:text-foreground"
            }`;

            return (
              <li key={item.href}>
                {item.href.startsWith("http") ? (
                  <a
                    href={item.href}
                    className={className}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={className}
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
