import type { Metadata } from "next";
import { ArticleBody } from "@/components/ArticleBody";
import { JsonLd } from "@/components/JsonLd";
import {
  MobileTableOfContents,
  TableOfContents,
} from "@/components/TableOfContents";
import { formatDate } from "@/lib/format";
import { getHeadings } from "@/lib/posts";
import { absoluteUrl, site } from "@/lib/site";
import { termsBlocks, termsUpdated } from "@/lib/terms";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms for using CodeAndBuild, its guides, code samples, AI Generator, and browser tools, including the rules for AI-generated content.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Terms of Service",
    description:
      "The terms for using CodeAndBuild, its guides, code samples, AI Generator, and browser tools, including the rules for AI-generated content.",
    url: "/terms",
  },
};

export default function TermsPage() {
  const toc = getHeadings(termsBlocks);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Terms of Service",
    url: absoluteUrl("/terms"),
    dateModified: termsUpdated,
    isPartOf: {
      "@type": "WebSite",
      name: site.name,
      url: site.url,
    },
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <JsonLd data={jsonLd} />
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,42rem)_16rem]">
        <article>
          <header>
            <p className="font-mono text-xs uppercase tracking-wider text-accent">Legal</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              Terms of Service
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">
              The rules for using {site.name}, its guides, and its AI tools.
            </p>
            <p className="mt-4 font-mono text-xs text-muted">
              Effective <time dateTime={termsUpdated}>{formatDate(termsUpdated)}</time>
            </p>
          </header>
          <MobileTableOfContents items={toc} />
          <ArticleBody blocks={termsBlocks} />
        </article>
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <TableOfContents items={toc} />
          </div>
        </aside>
      </div>
    </div>
  );
}
