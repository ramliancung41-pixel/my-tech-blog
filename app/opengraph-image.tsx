import { createOgImage, loadPublicImage, ogContentType, ogSize } from "@/lib/og";

export const alt = "CodeAndBuild: free guides for Next.js, AI coding, AI video, and game development";
export const size = ogSize;
export const contentType = ogContentType;

export default async function OpenGraphImage() {
  return createOgImage({
    kicker: "Free guides · Next.js · AI · Games",
    title: "Build real things with code and AI.",
    footer: "CodeAndBuild",
    image: await loadPublicImage("/images/hero-visit.jpg"),
  });
}
