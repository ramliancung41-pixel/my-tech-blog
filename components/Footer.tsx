import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { topics } from "@/lib/topics";

const footerColumns = [
  {
    title: "Guides",
    links: [
      { href: "/blog", label: "Blog / Guides" },
      { href: "/blog/unity-6-destructible-throwable-vehicle-physics-mobile-fps", label: "Latest guide" },
      { href: "/rss.xml", label: "RSS feed" },
    ],
  },
  {
    title: "Topics",
    links: topics.map((topic) => ({ href: `/topics/${topic.slug}`, label: topic.name })),
  },
  {
    title: "Studio",
    links: [
      { href: site.studioUrl, label: site.studioLabel },
      { href: "/tools/glass-login", label: "Glass login" },
      { href: "/tools/code-generator", label: "Code generator" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/services", label: "Services" },
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/privacy-policy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
    ],
  },
];

const legalLinks = [
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/blog", label: "Blog" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-card/40">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:grid-cols-5">
        <div>
          <p className="flex items-center gap-2.5 font-semibold tracking-tight text-foreground">
            <Image
              src="/images/logo.png"
              alt=""
              width={221}
              height={184}
              className="h-7 w-auto bg-transparent object-contain"
            />
            {site.name}
          </p>
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted">
            A full-stack web development and AI studio publishing free, practical guides for builders.
          </p>
          <a
            href={site.studioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-foreground"
          >
            Open {site.studioLabel}
            <span aria-hidden="true">→</span>
          </a>
        </div>
        {footerColumns.map((column) => (
          <div key={column.title}>
            <p className="font-mono text-xs uppercase tracking-wider text-muted">{column.title}</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {column.links.map((item) => (
                <li key={item.label}>
                  {item.href.startsWith("http") || item.href.endsWith(".xml") ? (
                    <a
                      href={item.href}
                      className="text-prose transition-colors hover:text-foreground"
                      {...(item.href.startsWith("http")
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link href={item.href} className="text-prose transition-colors hover:text-foreground">
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-5 text-xs text-muted sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <p>
            © {year} {site.name}. All rights reserved. Advertising is served by Google AdSense.
          </p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-4 gap-y-2">
              {legalLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-foreground">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
