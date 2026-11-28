import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { unstable_cache } from "next/cache";
import { isAllowedImageSrc } from "./images";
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

/**
 * Saves an image under public/images/blog for git-committed static hosting.
 * Disabled on Vercel (read-only filesystem) — paste an https URL there instead.
 * Never uses Vercel Blob put/list/head.
 */
export async function saveLocalBlogImage(file: File) {
  if (process.env.VERCEL) {
    throw new Error(
      "File uploads are disabled on Vercel. Paste an https image URL, or commit a file under /public/images/blog/.",
    );
  }

  const ext = EXTENSIONS[file.type];
  if (!ext) throw new Error("Use a JPG, PNG, WebP, or GIF.");

  const id = `${Date.now().toString(36)}-${randomBytes(4).toString("hex")}.${ext}`;
  const dir = join(process.cwd(), "public", "images", "blog");
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, id), Buffer.from(await file.arrayBuffer()));
  return `/images/blog/${id}`;
}

/** Legacy Redis media reads only — no list/head Blob ops. */
export async function readMedia(id: string) {
  const redis = getRedis();
  if (!redis || !/^[\w-]+\.(jpg|png|webp|gif)$/.test(id)) return null;
  const item = await redis.get<{ type: string; data: string }>(`${MEDIA_PREFIX}${id}`);
  return item ? { type: item.type, bytes: Buffer.from(item.data, "base64") } : null;
}

export function adminPostToPost(post: AdminPost): Post {
  const cover = post.coverImage.trim();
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
    coverImage: cover && isAllowedImageSrc(cover) ? cover : undefined,
    content: markdownToBlocks(post.markdown),
  };
}
