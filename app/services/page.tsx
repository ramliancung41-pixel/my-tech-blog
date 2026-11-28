import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services | Custom Websites & AI Tools",
  description:
    "Hire CodeAndBuild for AdSense-ready Next.js blogs, interactive utility sites, and custom AI apps with Gemini, automation, and low running costs.",
  alternates: { canonical: "/services" },
  openGraph: {
    type: "website",
    title: "Services | Custom Websites & AI Tools",
    description:
      "Hire CodeAndBuild for AdSense-ready Next.js blogs, interactive utility sites, and custom AI apps with Gemini, automation, and low running costs.",
    url: "/services",
  },
};

export const dynamic = "force-static";

const packages = [
  {
    name: "AdSense-Ready Tech & Content Blog",
    summary: "Ship a monetizable publication without bloated hosting bills.",
    points: [
      "Next.js SSG architecture for instant edge delivery",
      "SEO metadata, BlogPosting JSON-LD, and clean reading layout",
      "sitemap.xml, robots.txt, ads.txt, Privacy, and Terms",
      "Free-tier Vercel + Redis setup tuned for Hobby limits",
    ],
  },
  {
    name: "Interactive Web & Utility Site",
    summary: "Browser tools people actually use — fast, mobile-first, and branded.",
    points: [
      "Custom utilities like our /tools snippet and login demos",
      "Crisp UI/UX on the CodeAndBuild dark design system",
      "Mobile-first performance with lightweight CSS transitions",
      "Clear CTAs and conversion paths to contact or signup",
    ],
  },
  {
    name: "Custom AI Web App & Automation (Cut45 Stack)",
    summary: "Production AI workflows for creators and small businesses.",
    points: [
      "Gemini API integration with secure server-side keys",
      "Automated subtitling and translation pipelines",
      "Custom creator or business automation flows",
      "Architecture that stays within free-tier running costs",
    ],
  },
] as const;

const portfolio = [
  {
    name: site.name,
    url: site.url,
    href: "/",
    external: false,
    blurb: "AdSense-ready Next.js blog with SSG guides, SEO, and a premium dark reading experience.",
  },
  {
    name: "Cut45 AI Studio",
    url: "app.codeandbuild.tech",
    href: site.studioUrl,
    external: true,
    blurb: "Live AI studio for creators — generation and automation workflows on the Cut45 stack.",
  },
] as const;

export default function ServicesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: "Services",
        url: absoluteUrl("/services"),
        description:
          "Custom websites and AI tools from CodeAndBuild: AdSense-ready blogs, interactive utilities, and Cut45 AI automation.",
        isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
      },
      {
        "@type": "ItemList",
        name: "CodeAndBuild service packages",
        itemListElement: packages.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          description: item.summary,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Services", item: absoluteUrl("/services") },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="relative overflow-hidden border-b border-border">
        <div className="hero-mesh pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <nav aria-label="Breadcrumb" className="font-mono text-xs text-muted">
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
            <span aria-hidden="true"> / </span>
            <span className="text-foreground">Services</span>
          </nav>
          <p className="mt-5 font-mono text-xs uppercase tracking-wider text-accent">Hire CodeAndBuild</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-[1.08]">
            Custom Websites &amp; AI Tools Built for{" "}
            <span className="text-gradient">Speed and Growth.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">
            From AdSense-ready Next.js blogs to custom AI video and automation studios—built cleanly and optimized for
            low running costs.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="btn-primary rounded-full px-6 py-3 text-sm font-semibold transition-opacity"
            >
              Request a Quote
            </Link>
            <Link
              href="/blog"
              className="rounded-full border border-border bg-card/60 px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-accent/50"
            >
              See our guides
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Service packages</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Three focused offers. Pick one to start, or combine them into a full studio build.
        </p>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {packages.map((item, index) => (
            <article key={item.name} className="surface-card flex h-full flex-col rounded-2xl p-6">
              <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                Package {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-3 text-xl font-semibold tracking-tight text-foreground">{item.name}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{item.summary}</p>
              <ul className="mt-5 flex-1 space-y-2.5 text-sm leading-6 text-prose">
                {item.points.map((point) => (
                  <li key={point} className="flex gap-2">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6]"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/contact"
                className="mt-6 inline-flex text-sm font-medium text-accent transition-colors hover:text-foreground"
              >
                Request this package →
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl border-t border-border px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Live portfolio</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Proof of work you can open right now — the same stack we use for client projects.
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {portfolio.map((item) => (
            <article key={item.name} className="surface-card rounded-2xl p-6 transition-colors hover:border-accent/40">
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Live site</p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground">{item.name}</h3>
              <p className="mt-1 font-mono text-xs text-accent">{item.url}</p>
              <p className="mt-3 text-sm leading-6 text-muted">{item.blurb}</p>
              {item.external ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex text-sm font-medium text-accent transition-colors hover:text-foreground"
                >
                  Visit live →
                </a>
              ) : (
                <Link
                  href={item.href}
                  className="mt-5 inline-flex text-sm font-medium text-accent transition-colors hover:text-foreground"
                >
                  Visit live →
                </Link>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
        <div className="surface-card relative overflow-hidden rounded-2xl p-8 sm:p-10">
          <div className="hero-mesh pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
          <div className="relative">
            <h2 className="max-w-2xl text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Ready to ship something fast and lean?
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
              Tell us what you need — a monetizable blog, a utility site, or a Cut45-style AI app. We reply with a clear
              scope and quote.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="btn-primary rounded-full px-6 py-3 text-sm font-semibold transition-opacity"
              >
                Request a Quote
              </Link>
              <a
                href={site.studioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-border bg-background/40 px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-accent/50"
              >
                Open {site.studioLabel}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
