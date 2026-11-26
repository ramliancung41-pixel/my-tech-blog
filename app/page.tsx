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
  const toolCount = 2;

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

  const stats = [
    { value: `${posts.length}`, label: "free guides" },
    { value: `${topics.length}`, label: "topics" },
    { value: `${toolCount}`, label: "browser tools" },
    {
      value: new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }).format(
        new Date(lead.date),
      ),
      label: "last update",
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="relative overflow-hidden border-b border-border">
        <div className="hero-mesh pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,1fr)_26rem]">
          <div>
            <Link
              href="/tools/glass-login"
              className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3.5 py-1.5 text-xs font-medium text-accent transition-colors hover:bg-accent/20"
            >
              <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold uppercase text-background">
                New
              </span>
              Try the glass 3D login demo
              <span aria-hidden="true">→</span>
            </Link>
            <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl sm:leading-[1.04]">
              Build real things with <span className="text-gradient">code and AI.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">
              Step-by-step guides for Next.js, AI coding, AI video, and game development. Every guide
              ships with code or prompts you can use the same day, and every one is free.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="#guides"
                className="rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-90"
              >
                Start reading
              </Link>
              <Link
                href="/tools/glass-login"
                className="rounded-full border border-border bg-background/40 px-6 py-3 text-sm font-semibold text-foreground backdrop-blur transition-colors hover:border-accent"
              >
                Open the glass login
              </Link>
            </div>
            <dl className="mt-12 grid max-w-2xl grid-cols-2 gap-6 border-t border-border pt-8 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-muted">{stat.label}</dt>
                  <dd className="mt-1 text-lg font-semibold tracking-tight text-foreground">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          {lead ? (
            <article className="group relative overflow-hidden rounded-3xl border border-border bg-card/80 shadow-[0_30px_80px_-30px_rgba(99,102,241,0.55)]">
              {lead.coverImage ? (
                <div className="relative aspect-[16/10] border-b border-border">
                  <CoverImage src={lead.coverImage} alt={lead.coverAlt ?? lead.title} priority sizes="(min-width: 1024px) 26rem, 100vw" />
                </div>
              ) : null}
              <div className="p-6">
                <p className="font-mono text-[11px] uppercase tracking-wider text-accent">Latest guide · {lead.category}</p>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-foreground">
                  <Link href={`/blog/${lead.slug}`} className="hover:text-accent">
                    {lead.title}
                  </Link>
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
        <div className="mt-4 max-w-3xl space-y-4 text-base leading-7 text-prose">
          <p>
            {site.name} is a free publication for builders. Each guide solves one concrete problem — ship a
            Next.js page, wire an AI API safely, write a cinematic video prompt, or move a Blender asset into
            Unity — with steps, code, or copy-paste prompts you can use the same day.
          </p>
          <p>
            We publish original English tutorials written from real project work, not placeholder pages or
            scraped summaries. Start with a topic below, browse the{" "}
            <Link href="/blog" className="font-medium text-accent underline decoration-accent/40 underline-offset-4">
              full guide library
            </Link>
            , or read{" "}
            <Link href="/about" className="font-medium text-accent underline decoration-accent/40 underline-offset-4">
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
              className="group rounded-2xl border border-border bg-card/80 p-5 transition hover:border-accent/60 hover:shadow-[0_0_40px_-18px_rgba(125,211,252,0.6)]"
            >
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                {getTopicPosts(topic.slug).length} guides
              </p>
              <p className="mt-2 text-lg font-semibold tracking-tight text-foreground group-hover:text-accent">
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
            className="rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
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
        const shown = topicPosts.filter((post) => post.slug !== lead.slug && !latest.includes(post)).slice(0, 3);
        if (shown.length === 0) return null;
        return (
          <section key={topic.slug} className="mx-auto w-full max-w-6xl border-t border-border px-4 py-14 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-foreground">{topic.name}</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{topic.description}</p>
              </div>
              <Link
                href={`/topics/${topic.slug}`}
                className="rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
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
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 sm:p-10">
          <div className="hero-mesh pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative">
            <h2 className="max-w-2xl text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Know someone learning to build? Send them here.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
              Every guide is free. Share {site.name} with your team, your class, or your feed, or follow new
              guides in any reader with the{" "}
              <a href="/rss.xml" className="font-medium text-accent underline decoration-accent/40 underline-offset-4">
                RSS feed
              </a>
              .
            </p>
            <div className="mt-6">
              <ShareBar url={absoluteUrl("/")} title={`${site.name}: free guides for Next.js, AI coding, AI video, and game dev`} label="Share CodeAndBuild" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
