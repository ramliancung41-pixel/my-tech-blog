import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { JsonLd } from "@/components/JsonLd";
import { getPosts } from "@/lib/content";
import { absoluteUrl, site } from "@/lib/site";
import { topics } from "@/lib/topics";

export const metadata: Metadata = {
  title: "All guides",
  description:
    "Every CodeAndBuild guide in one place: Next.js, React, Supabase, AI coding, AI video and art, and Blender to Unity game development.",
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    title: "All guides",
    description:
      "Every CodeAndBuild guide in one place: Next.js, React, Supabase, AI coding, AI video and art, and Blender to Unity game development.",
    url: "/blog",
  },
};

export const dynamic = "force-static";
export const revalidate = false;

export default async function BlogIndexPage() {
  const posts = await getPosts();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `${site.name} guides`,
        url: absoluteUrl("/blog"),
        hasPart: posts.map((post) => ({
          "@type": "BlogPosting",
          headline: post.title,
          url: absoluteUrl(`/blog/${post.slug}`),
          datePublished: post.date,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Guides", item: absoluteUrl("/blog") },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="relative overflow-hidden border-b border-border">
        <div className="hero-mesh pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <nav aria-label="Breadcrumb" className="font-mono text-xs text-muted">
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
            <span aria-hidden="true"> / </span>
            <span className="text-foreground">Blog</span>
          </nav>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            All <span className="text-gradient">guides</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">
            {posts.length} free, original guides with code and prompts you can use today. Newest first, or pick a
            topic.
          </p>
          <div className="prose-readable mt-6 max-w-3xl space-y-4 text-base text-prose">
            <p>
              This library covers web development, AI coding, AI video and art, and game development. Each article
              is written as a full lesson with clear headings, step-by-step instructions, and examples — not a
              teaser page or placeholder draft.
            </p>
            <p>
              New guides are added regularly and listed in our{" "}
              <a
                href="/sitemap.xml"
                className="font-medium text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
              >
                sitemap
              </a>{" "}
              for search engines. If a page needs a correction, use the{" "}
              <Link
                href="/contact"
                className="font-medium text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
              >
                contact form
              </Link>
              .
            </p>
          </div>
          <h2 className="mt-10 text-lg font-semibold tracking-tight text-foreground">Browse by topic</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {topics.map((topic) => (
              <Link
                key={topic.slug}
                href={`/topics/${topic.slug}`}
                className="rounded-full border border-border bg-card/60 px-3.5 py-1.5 text-sm text-foreground transition-colors hover:border-accent/50 hover:text-accent"
              >
                {topic.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="sr-only">Guide list</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <ArticleCard key={post.slug} post={post} />
          ))}
        </div>
      </section>
    </>
  );
}
