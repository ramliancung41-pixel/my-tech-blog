import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/ArticleBody";
import { ArticleCard } from "@/components/ArticleCard";
import { CoverImage } from "@/components/CoverImage";
import { JsonLd } from "@/components/JsonLd";
import { ShareBar } from "@/components/ShareBar";
import { ViewTracker } from "@/components/ViewTracker";
import {
  MobileTableOfContents,
  TableOfContents,
} from "@/components/TableOfContents";
import { formatDate } from "@/lib/format";
import { getPostBySlug, getPosts, relatedPosts } from "@/lib/content";
import { getHeadings } from "@/lib/posts";
import { absoluteUrl, site } from "@/lib/site";
import { getTopicForPost } from "@/lib/topics";

type BlogPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return (await getPosts()).map((post) => ({ slug: post.slug }));
}

/** Pre-render every known guide at build time for Vercel edge cache. */
export const dynamic = "force-static";
export const dynamicParams = true;
export const revalidate = false;

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return { title: "Guide not found" };
  }

  return {
    title: post.seoTitle ? { absolute: post.seoTitle } : post.title,
    description: post.description,
    authors: [{ name: post.author ?? site.name, url: site.url }],
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      type: "article",
      title: post.seoTitle ?? post.title,
      description: post.description,
      url: `/blog/${post.slug}`,
      publishedTime: post.date,
      modifiedTime: post.date,
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPageProps) {
  const { slug } = await params;
  const posts = await getPosts();
  const post = posts.find((item) => item.slug === slug);

  if (!post) {
    notFound();
  }

  const toc = getHeadings(post.content);
  const related = relatedPosts(posts, post);
  const topic = getTopicForPost(post);
  const url = absoluteUrl(`/blog/${post.slug}`);
  const shareImage = post.coverImage ? absoluteUrl(post.coverImage) : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        dateModified: post.date,
        inLanguage: "en",
        mainEntityOfPage: url,
        url,
        keywords: post.tags.join(", "),
        articleSection: post.category,
        ...(post.coverImage ? { image: absoluteUrl(post.coverImage) } : {}),
        author:
          post.author && !post.author.includes("Team")
            ? { "@type": "Person", name: post.author, url: absoluteUrl("/about") }
            : { "@type": "Organization", name: post.author ?? site.name, url: site.url },
        publisher: {
          "@type": "Organization",
          name: site.name,
          url: site.url,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: topic.name,
            item: absoluteUrl(`/topics/${topic.slug}`),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: post.title,
            item: url,
          },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <JsonLd data={jsonLd} />
      <ViewTracker slug={post.slug} />
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,48rem)_1fr]">
        <article className="mx-auto min-w-0 w-full max-w-3xl lg:mx-0">
          <header>
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
                <li>
                  <Link href="/" className="transition-colors hover:text-foreground">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href={`/topics/${topic.slug}`} className="transition-colors hover:text-foreground">
                    {topic.name}
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground">{post.category}</li>
              </ol>
            </nav>
            <p className="mt-6 font-mono text-xs uppercase tracking-wider text-accent">{post.category}</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-[1.1]">
              {post.title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">{post.description}</p>
            <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 font-mono text-xs text-muted">
              {post.author ? <span>{post.author}</span> : null}
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span>{post.readingMinutes} min read</span>
            </div>
            <ul className="mt-6 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-border bg-card px-2.5 py-1 font-mono text-xs text-muted"
                >
                  {tag}
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <ShareBar url={url} title={post.title} image={shareImage} />
            </div>
            {post.coverImage ? (
              <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl border border-border">
                <CoverImage
                  src={post.coverImage}
                  alt={post.coverAlt ?? post.title}
                  priority
                  sizes="(min-width: 1024px) 48rem, 100vw"
                />
              </div>
            ) : null}
          </header>
          <MobileTableOfContents items={toc} />
          <ArticleBody blocks={post.content} />
          <div className="surface-card mt-14 rounded-2xl p-6">
            <p className="text-lg font-semibold tracking-tight text-foreground">
              Found this useful? Send it to someone building the same thing.
            </p>
            <p className="mt-2 text-sm leading-6 text-muted">
              Sharing is the main way new readers find {site.name}. One click posts this guide with its cover
              image.
            </p>
            <div className="mt-5">
              <ShareBar url={url} title={post.title} image={shareImage} label="Share this guide" />
            </div>
          </div>
        </article>
        <aside className="hidden min-w-0 lg:block">
          <div className="sticky top-24 rounded-2xl border border-border bg-card/50 p-5">
            <TableOfContents items={toc} />
          </div>
        </aside>
      </div>
      {related.length > 0 ? (
        <section className="mt-16 border-t border-border pt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">Read next</h2>
            <Link
              href={`/topics/${topic.slug}`}
              className="text-sm font-medium text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
            >
              All {topic.name} guides
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ArticleCard key={item.slug} post={item} headingLevel={3} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
