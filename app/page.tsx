import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { CoverImage } from "@/components/CoverImage";
import { JsonLd } from "@/components/JsonLd";
import { ShareBar } from "@/components/ShareBar";
import { getPosts, postsInTopic } from "@/lib/content";
import { absoluteUrl, site } from "@/lib/site";
import { topics } from "@/lib/topics";

export const revalidate = 300;

export default async function Home() {
  const posts = await getPosts();
  const getTopicPosts = (slug: string) => postsInTopic(posts, slug);
  const [lead, ...rest] = posts;
  const latest = rest.slice(0, 6);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: site.name,
    description: site.description,
    url: site.url,
    inLanguage: "en",
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: site.url,
      logo: absoluteUrl("/images/logo.png"),
    },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      url: absoluteUrl(`/blog/${post.slug}`),
      ...(post.coverImage ? { image: absoluteUrl(post.coverImage) } : {}),
    })),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="relative overflow-hidden border-b border-border">
        <div className="hero-mesh pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,1fr)_26rem]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3.5 py-1.5 text-xs font-medium text-muted">
              <span className="badge-accent rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                2026
              </span>
              Free guides for builders who ship with code and AI
            </p>
            <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-foreground sm:text-6xl sm:leading-[1.05]">
              Build real products with <span className="text-gradient">CodeAndBuild.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
              Practical Next.js, AI coding, and AI video guides — plus Cut45 Studio for creators who need
              production-ready workflows.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/blog"
                className="btn-primary rounded-full px-6 py-3 text-sm font-semibold transition-opacity"
              >
                Browse guides
              </Link>
              <a
                href={site.studioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-border bg-card/60 px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-accent/50 hover:bg-surface/60"
              >
                Open {site.studioLabel}
              </a>
            </div>
          </div>
          {lead ? (
            <article className="surface-card group relative overflow-hidden rounded-2xl">
              {lead.coverImage ? (
                <div className="relative aspect-[16/10] border-b border-border">
                  <CoverImage
                    src={lead.coverImage}
                    alt={lead.coverAlt ?? lead.title}
                    priority
                    sizes="(min-width: 1024px) 26rem, 100vw"
                  />
                </div>
              ) : null}
              <div className="p-6">
                <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                  Latest guide · {lead.category}
                </p>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-foreground transition-colors group-hover:text-accent">
                  <Link href={`/blog/${lead.slug}`}>{lead.title}</Link>
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted">{lead.excerpt}</p>
                <p className="mt-4 font-mono text-xs text-muted">{lead.readingMinutes} min read</p>
              </div>
            </article>
          ) : null}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pt-14 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">
          Practical guides for people who ship
        </h2>
        <div className="prose-readable mt-4 max-w-3xl space-y-4 text-base text-prose">
          <p>
            {site.name} is a free publication for builders. Each guide solves one concrete problem — ship a
            Next.js page, wire an AI API safely, write a cinematic video prompt, or move a Blender asset into
            Unity — with steps, code, or copy-paste prompts you can use the same day.
          </p>
          <p>
            We publish original English tutorials written from real project work, not placeholder pages or
            scraped summaries. Start with a topic below, browse the{" "}
            <Link
              href="/blog"
              className="font-medium text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
            >
              full guide library
            </Link>
            , or read{" "}
            <Link
              href="/about"
              className="font-medium text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
            >
              how we write
            </Link>
            .
          </p>
        </div>
        <h2 className="mt-12 text-2xl font-semibold tracking-tight text-foreground">Pick a topic</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Four focused libraries. Every topic page lists its guides with titles, excerpts, and reading time.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {topics.map((topic) => (
            <Link
              key={topic.slug}
              href={`/topics/${topic.slug}`}
              className="surface-card group rounded-2xl p-5 transition-colors hover:border-accent/40 hover:bg-surface/40"
            >
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                {getTopicPosts(topic.slug).length} guides
              </p>
              <p className="mt-2 text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-accent">
                {topic.name}
              </p>
              <p className="mt-1 text-sm leading-6 text-muted">{topic.short}</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="guides" className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">Latest guides</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">The most recent guides, newest first.</p>
          </div>
          <Link
            href="/blog"
            className="rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent"
          >
            All {posts.length} guides →
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((post) => (
            <ArticleCard key={post.slug} post={post} headingLevel={3} />
          ))}
        </div>
      </section>

      {topics.map((topic) => {
        const topicPosts = getTopicPosts(topic.slug);
        const shown = topicPosts
          .filter((post) => post.slug !== lead?.slug && !latest.includes(post))
          .slice(0, 3);
        if (shown.length === 0) return null;
        return (
          <section
            key={topic.slug}
            className="mx-auto w-full max-w-6xl border-t border-border px-4 py-14 sm:px-6"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-foreground">{topic.name}</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{topic.description}</p>
              </div>
              <Link
                href={`/topics/${topic.slug}`}
                className="rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent"
              >
                All {topicPosts.length} guides →
              </Link>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((post) => (
                <ArticleCard key={post.slug} post={post} headingLevel={3} />
              ))}
            </div>
          </section>
        );
      })}

      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
        <div className="surface-card relative overflow-hidden rounded-2xl p-8 sm:p-10">
          <div className="hero-mesh pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
          <div className="relative">
            <h2 className="max-w-2xl text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Know someone learning to build? Send them here.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
              Every guide is free. Share {site.name} with your team, your class, or your feed, or follow new
              guides in any reader with the{" "}
              <a
                href="/rss.xml"
                className="font-medium text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
              >
                RSS feed
              </a>
              .
            </p>
            <div className="mt-6">
              <ShareBar
                url={absoluteUrl("/")}
                title={`${site.name}: free guides for Next.js, AI coding, AI video, and game dev`}
                label="Share CodeAndBuild"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
