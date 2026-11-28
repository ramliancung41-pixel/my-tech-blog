import type { Post } from "./posts";

export type Topic = {
  slug: string;
  name: string;
  short: string;
  description: string;
  categories: string[];
};

export const topics: Topic[] = [
  {
    slug: "web-development",
    name: "Web Development",
    short: "Next.js, React, Supabase, and SEO",
    description:
      "Next.js, React, TypeScript, Supabase, Postgres, CSS, and SEO guides with code you can paste into a real project.",
    categories: [
      "Next.js",
      "React",
      "TypeScript",
      "CSS",
      "Supabase",
      "PostgreSQL",
      "Git",
      "Development",
      "SEO",
      "Publishing",
      "Web Development & AI",
    ],
  },
  {
    slug: "ai-coding",
    name: "AI Coding",
    short: "Cursor, prompts, and AI APIs",
    description:
      "Cursor rules, prompt engineering, coding agents, and AI APIs wired into Next.js routes.",
    categories: ["AI Coding", "AI", "AI & Development"],
  },
  {
    slug: "ai-video-art",
    name: "AI Video & Art",
    short: "Prompts, stills, and short films",
    description:
      "Photoreal image prompts, character sheets, Fal.ai and LTX Video clips, voiceover, subtitles, and edit plans for short films.",
    categories: ["AI Art", "AI Video", "AI Trends", "AI & Video Automation"],
  },
  {
    slug: "game-development",
    name: "Game Development",
    short: "Blender to Unity",
    description:
      "Blender modeling, export settings, light baking, and Unity data patterns for small games that ship.",
    categories: ["Game Design"],
  },
];

export const postCategories = topics.flatMap((topic) =>
  topic.categories.map((category) => ({ category, topic: topic.name })),
);

export function getTopic(slug: string) {
  return topics.find((topic) => topic.slug === slug);
}

export function getTopicForPost(post: Post) {
  return topics.find((topic) => topic.categories.includes(post.category)) ?? topics[0];
}
