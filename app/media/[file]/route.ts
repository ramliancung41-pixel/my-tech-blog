import { readMedia } from "@/lib/admin-posts";

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const media = await readMedia((await params).file);
  if (!media) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(media.bytes), {
    headers: {
      "Content-Type": media.type,
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}
