import { Redis } from "@upstash/redis";

let client: Redis | null | undefined;

export function getRedis() {
  if (client !== undefined) return client;
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  client = url && token ? new Redis({ url, token }) : null;
  return client;
}

const DAY_KEY_TTL_SECONDS = 60 * 60 * 24 * 40;

function day(offset = 0) {
  return new Date(Date.now() - offset * 86_400_000).toISOString().slice(0, 10);
}

export async function recordView(slug: string) {
  const redis = getRedis();
  if (!redis) return;
  const dayKey = `views:day:${day()}:${slug}`;
  await redis
    .pipeline()
    .incr(`views:total:${slug}`)
    .incr(dayKey)
    .expire(dayKey, DAY_KEY_TTL_SECONDS)
    .exec();
}

export type ViewStats = { total: number; last7: number; today: number };

export async function getViewStats(slugs: string[]): Promise<Map<string, ViewStats> | null> {
  const redis = getRedis();
  if (!redis) return null;
  const stats = new Map<string, ViewStats>();
  if (slugs.length === 0) return stats;

  const days = Array.from({ length: 7 }, (_, index) => day(index));
  const keys = [
    ...slugs.map((slug) => `views:total:${slug}`),
    ...days.flatMap((date) => slugs.map((slug) => `views:day:${date}:${slug}`)),
  ];
  const values = (await redis.mget<(number | null)[]>(...keys)).map((value) => Number(value ?? 0));

  slugs.forEach((slug, index) => {
    let last7 = 0;
    days.forEach((_, dayIndex) => {
      last7 += values[slugs.length * (dayIndex + 1) + index];
    });
    stats.set(slug, {
      total: values[index],
      last7,
      today: values[slugs.length + index],
    });
  });
  return stats;
}

const LOCK_ATTEMPTS = 5;
const LOCK_SECONDS = 15 * 60;

export async function loginLocked(ip: string) {
  const redis = getRedis();
  if (!redis) return false;
  return Number((await redis.get(`login:fail:${ip}`)) ?? 0) >= LOCK_ATTEMPTS;
}

export async function recordLoginFailure(ip: string) {
  const redis = getRedis();
  if (!redis) return;
  const key = `login:fail:${ip}`;
  await redis.pipeline().incr(key).expire(key, LOCK_SECONDS).exec();
}

export async function clearLoginFailures(ip: string) {
  await getRedis()?.del(`login:fail:${ip}`);
}
