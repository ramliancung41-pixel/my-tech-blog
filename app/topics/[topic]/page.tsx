import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { JsonLd } from "@/components/JsonLd";
import { ShareBar } from "@/components/ShareBar";
import { absoluteUrl } from "@/lib/site";
import { getPosts, postsInTopic } from "@/lib/content";
import { getTopic, topics } from "@/lib/topics";

type TopicPageProps = {
  params: Promise<{ topic: string }>;
};

export function generateStaticParams() {
  return topics.map((topic) => ({ topic: topic.slug }));
}

export const dynamicParams = false;
export const revalidate = 300;

export async function generateMetadata({ params }: TopicPageProps): Promise<Metadata> {
  const topic = getTopic((await params).topic);
  if (!topic) return { title: "Topic not found" };
  const title = `${topic.name} guides`;
  return {
    title,
    description: topic.description,
    alternates: { canonical: `/topics/${topic.slug}` },
    openGraph: {
      type: "website",
      title,
      description: topic.description,
      url: `/topics/${topic.slug}`,
    },
    twitter: { card: "summary_large_image", title, description: topic.description },
  };
}

export default async function TopicPage({ params }: TopicPageProps) {
  const topic = getTopic((await params).topic);
  if (!topic) notFound();
  const posts = postsInTopic(await getPosts(), topic.slug);
  const url = absoluteUrl(`/topics/${topic.slug}`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${topic.name} guides`,
    description: topic.description,
    url,
    hasPart: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      url: absoluteUrl(`/blog/${post.slug}`),
      datePublished: post.date,
    })),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="relative overflow-hidden border-b border-border">
        <div className="hero-mesh pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <nav aria-label="Breadcrumb" className="font-mono text-xs text-muted">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <span aria-hidden="true"> / </span>
            <span className="text-foreground">{topic.name}</span>
          </nav>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
            {topic.name} <span className="text-gradient">guides</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">{topic.description}</p>
          <p className="mt-4 font-mono text-xs text-muted">{posts.length} guides, newest first</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {topics.map((item) => (
              <Link
                key={item.slug}
                href={`/topics/${item.slug}`}
                aria-current={item.slug === topic.slug ? "page" : undefined}
                className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                  item.slug === topic.slug
                    ? "border-accent bg-accent/15 text-accent"
                    : "border-border text-foreground hover:border-accent"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <ArticleCard key={post.slug} post={post} />
          ))}
        </div>
        <div className="mt-12 rounded-2xl border border-border bg-card p-6">
          <ShareBar url={url} title={`${topic.name} guides on CodeAndBuild`} label="Share this topic" />
        </div>
      </section>
    </>
  );
}
