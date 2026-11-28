import type { MetadataRoute } from "next";
import { getPosts, postsInTopic } from "@/lib/content";
import { privacyUpdated } from "@/lib/privacy";
import { termsUpdated } from "@/lib/terms";
import { absoluteUrl } from "@/lib/site";
import { topics } from "@/lib/topics";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();
  const getTopicPosts = (slug: string) => postsInTopic(posts, slug);

  return [
    {
      url: absoluteUrl("/"),
      lastModified: posts[0]?.date ?? privacyUpdated,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/about"),
      lastModified: privacyUpdated,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: absoluteUrl("/contact"),
      lastModified: privacyUpdated,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: absoluteUrl("/services"),
      lastModified: privacyUpdated,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/blog"),
      lastModified: posts[0]?.date ?? privacyUpdated,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/terms"),
      lastModified: termsUpdated,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: absoluteUrl("/privacy-policy"),
      lastModified: privacyUpdated,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: absoluteUrl("/tools/code-generator"),
      lastModified: privacyUpdated,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: absoluteUrl("/tools/glass-login"),
      lastModified: "2026-10-15",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...topics.map((topic) => ({
      url: absoluteUrl(`/topics/${topic.slug}`),
      lastModified: getTopicPosts(topic.slug)[0]?.date ?? privacyUpdated,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: post.date,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
