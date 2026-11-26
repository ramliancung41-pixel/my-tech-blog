import { adminPostToPost, listAdminPosts } from "./admin-posts";
import { getAllPosts, type Post } from "./posts";
import { getTopic } from "./topics";

export async function getPosts(): Promise<Post[]> {
  const builtIn = getAllPosts();
  const builtInSlugs = new Set(builtIn.map((post) => post.slug));
  const published = (await listAdminPosts())
    .filter((post) => !builtInSlugs.has(post.slug))
    .map(adminPostToPost);
  return [...published, ...builtIn].sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1));
}

export async function getPostBySlug(slug: string) {
  return (await getPosts()).find((post) => post.slug === slug);
}

export function relatedPosts(posts: Post[], current: Post, count = 3) {
  const tags = new Set(current.tags);
  return posts
    .filter((post) => post.slug !== current.slug)
    .map((post, index) => ({
      post,
      index,
      score: (post.category === current.category ? 3 : 0) + post.tags.filter((tag) => tags.has(tag)).length,
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, count)
    .map((entry) => entry.post);
}

export function postsInTopic(posts: Post[], topicSlug: string) {
  const topic = getTopic(topicSlug);
  if (!topic) return [];
  return posts.filter((post) => topic.categories.includes(post.category));
}
