"use server";

import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { endSession, isAdmin, passwordMatches, startSession } from "@/lib/admin-auth";
import { ADMIN_POSTS_TAG, deleteAdminPost, getAdminPost, saveAdminPost, saveLocalBlogImage } from "@/lib/admin-posts";
import { isAllowedImageSrc } from "@/lib/images";
import { slugify } from "@/lib/markdown";
import { getAllPosts } from "@/lib/posts";
import { postCategories } from "@/lib/topics";
import { clearLoginFailures, loginLocked, recordLoginFailure } from "@/lib/views";

export type FormResult = { error?: string; slug?: string };

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}

export async function login(_: FormResult, formData: FormData): Promise<FormResult> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (await loginLocked(ip).catch(() => false)) {
    return { error: "Too many wrong attempts. Sign-in is locked for 15 minutes." };
  }
  const password = String(formData.get("password") ?? "");
  if (!passwordMatches(password)) {
    await recordLoginFailure(ip).catch(() => {});
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { error: "That password is not correct." };
  }
  await clearLoginFailures(ip).catch(() => {});
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin");
}

/** Local-dev only: writes under /public/images/blog. Production should paste https URLs. */
export async function uploadImageAction(formData: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose an image first." };
  if (!file.type.startsWith("image/")) return { error: "That file is not an image." };
  if (file.size > MAX_IMAGE_BYTES) return { error: "Images must be under 4 MB. Export a smaller JPG and try again." };
  try {
    return { url: await saveLocalBlogImage(file) };
  } catch (error) {
    console.error("Image save failed", error);
    const message = error instanceof Error ? error.message : "The image could not be saved.";
    return { error: message };
  }
}

export async function savePost(_: FormResult, formData: FormData): Promise<FormResult> {
  await requireAdmin();
  const originalSlug = String(formData.get("originalSlug") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const slug = slugify(String(formData.get("slug") ?? "") || title);
  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const tags = String(formData.get("tags") ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 6);
  const coverImage = String(formData.get("coverImage") ?? "").trim();
  const markdown = String(formData.get("markdown") ?? "");
  const date = String(formData.get("date") ?? "") || new Date().toISOString().slice(0, 10);

  if (!title) return { error: "Add a title." };
  if (!slug) return { error: "Add a URL slug using letters and numbers." };
  if (!description) return { error: "Add a short description. It shows in Google and on cards." };
  if (!postCategories.some((item) => item.category === category)) return { error: "Pick a category." };
  if (!markdown.trim()) return { error: "Write the article before publishing." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Use a date like 2026-10-28." };
  if (coverImage && !isAllowedImageSrc(coverImage)) {
    return {
      error:
        "Cover image must be an https URL or a local path like /images/blog/cover.jpg (Vercel Blob uploads are disabled).",
    };
  }
  if (getAllPosts().some((post) => post.slug === slug)) {
    return { error: "A built-in guide already uses that URL. Change the slug." };
  }
  if (slug !== originalSlug && (await getAdminPost(slug))) {
    return { error: "Another post already uses that URL. Change the slug." };
  }

  try {
    await saveAdminPost({
      slug,
      title,
      description,
      category,
      tags: tags.length ? tags : [category],
      coverImage,
      markdown,
      date,
      author: "CodeAndBuild Team",
      updatedAt: new Date().toISOString(),
    });
    if (originalSlug && originalSlug !== slug) await deleteAdminPost(originalSlug);
  } catch (error) {
    console.error("Saving post failed", error);
    return { error: "The post could not be saved. Try again in a moment." };
  }

  updateTag(ADMIN_POSTS_TAG);
  revalidatePath(`/blog/${slug}`);
  if (originalSlug && originalSlug !== slug) revalidatePath(`/blog/${originalSlug}`);
  revalidatePath("/blog");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/", "layout");
  return { slug };
}

export async function deletePost(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "");
  if (slug) {
    await deleteAdminPost(slug);
    updateTag(ADMIN_POSTS_TAG);
    revalidatePath(`/blog/${slug}`);
    revalidatePath("/blog");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    revalidatePath("/", "layout");
  }
  redirect("/admin");
}
