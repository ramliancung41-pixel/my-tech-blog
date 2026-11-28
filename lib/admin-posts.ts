import { randomBytes } from "node:crypto";
import { unstable_cache } from "next/cache";
import { countWords, markdownToBlocks } from "./markdown";
import type { Post } from "./posts";
import { getRedis } from "./views";

export type AdminPost = {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  coverImage: string;
  markdown: string;
  date: string;
  author: string;
  updatedAt: string;
};

export const ADMIN_POSTS_TAG = "admin-posts";
const POSTS_KEY = "admin:posts";
const MEDIA_PREFIX = "media:";

export async function readAdminPosts(): Promise<AdminPost[]> {
  const redis = getRedis();
  if (!redis) return [];
  try {
    const all = await redis.hgetall<Record<string, AdminPost>>(POSTS_KEY);
    return all ? Object.values(all) : [];
  } catch (error) {
    console.error("Could not load admin posts", error);
    return [];
  }
}

export const listAdminPosts = unstable_cache(readAdminPosts, [POSTS_KEY], {
  // Tag-only: stay static at the edge until admin publish calls updateTag.
  revalidate: false,
  tags: [ADMIN_POSTS_TAG],
});

export async function getAdminPost(slug: string) {
  const redis = getRedis();
  if (!redis) return undefined;
  return (await redis.hget<AdminPost>(POSTS_KEY, slug)) ?? undefined;
}

export async function saveAdminPost(post: AdminPost) {
  const redis = getRedis();
  if (!redis) throw new Error("Post storage is not connected");
  await redis.hset(POSTS_KEY, { [post.slug]: post });
}

export async function deleteAdminPost(slug: string) {
  await getRedis()?.hdel(POSTS_KEY, slug);
}

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function uploadImage(file: File) {
  const redis = getRedis();
  if (!redis) throw new Error("Image storage is not connected");
  const ext = EXTENSIONS[file.type] ?? "jpg";
  const id = `${randomBytes(9).toString("base64url")}.${ext}`;
  const data = Buffer.from(await file.arrayBuffer()).toString("base64");
  await redis.set(`${MEDIA_PREFIX}${id}`, { type: file.type || "image/jpeg", data });
  return `/media/${id}`;
}

export async function readMedia(id: string) {
  const redis = getRedis();
  if (!redis || !/^[\w-]+\.(jpg|png|webp|gif)$/.test(id)) return null;
  const item = await redis.get<{ type: string; data: string }>(`${MEDIA_PREFIX}${id}`);
  return item ? { type: item.type, bytes: Buffer.from(item.data, "base64") } : null;
}

export function adminPostToPost(post: AdminPost): Post {
  return {
    slug: post.slug,
    title: post.title,
    description: post.description,
    excerpt: post.description,
    category: post.category,
    date: post.date,
    readingMinutes: Math.max(1, Math.round(countWords(post.markdown) / 200)),
    featured: true,
    tags: post.tags,
    author: post.author,
    coverImage: post.coverImage || undefined,
    content: markdownToBlocks(post.markdown),
  };
}
