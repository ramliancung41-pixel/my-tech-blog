import { isAdmin } from "@/lib/admin-auth";
import { getPostBySlug } from "@/lib/content";
import { recordView } from "@/lib/views";

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse/i;

export async function POST(request: Request) {
  if (BOT.test(request.headers.get("user-agent") ?? "") || (await isAdmin())) {
    return new Response(null, { status: 204 });
  }

  const body = (await request.json().catch(() => null)) as { slug?: unknown } | null;
  const slug = typeof body?.slug === "string" ? body.slug.slice(0, 120) : "";
  if (!slug || !(await getPostBySlug(slug))) return new Response(null, { status: 204 });

  try {
    await recordView(slug);
  } catch (error) {
    console.error("Could not record view", error);
  }
  return new Response(null, { status: 204 });
}
