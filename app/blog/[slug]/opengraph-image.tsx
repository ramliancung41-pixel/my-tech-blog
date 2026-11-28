import { getPostBySlug, getPosts } from "@/lib/content";
import { createOgImage, loadPublicImage, ogContentType, ogSize } from "@/lib/og";

export const alt = "CodeAndBuild guide";
export const size = ogSize;
export const contentType = ogContentType;
export const dynamic = "force-static";

export async function generateStaticParams() {
  return (await getPosts()).map((post) => ({ slug: post.slug }));
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  return createOgImage({
    kicker: post?.category ?? "CodeAndBuild",
    title: post?.title ?? "Guide",
    footer: "CodeAndBuild",
    image: await loadPublicImage(post?.coverImage),
  });
}
