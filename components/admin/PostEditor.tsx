"use client";

import Link from "next/link";
import { useActionState, useMemo, useRef, useState, type ChangeEvent } from "react";
import { savePost, uploadImageAction, type FormResult } from "@/app/admin/actions";
import { ArticleBody } from "@/components/ArticleBody";
import type { AdminPost } from "@/lib/admin-posts";
import { countWords, markdownToBlocks, slugify } from "@/lib/markdown";
import { topics } from "@/lib/topics";

const STARTER = `Start with two or three sentences that tell the reader what they will get from this post.

## First step

Explain the first step in plain words.

- A point the reader should remember
- Another point

## Second step

\`\`\`text prompt.txt
Paste a prompt or code here.
\`\`\`

> **Tip**: A short tip that helps the reader avoid a common mistake.

## Wrap up

Finish with what the reader can do next.
`;

const MAX_IMAGE_WIDTH = 1600;

async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_WIDTH / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

const field =
  "mt-2 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-normal text-foreground outline-none transition-colors focus:border-accent";
const label = "block text-sm font-medium text-foreground";
const smallButton =
  "rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-accent hover:text-accent";

export function PostEditor({ initial }: { initial?: AdminPost }) {
  const [state, action, pending] = useActionState<FormResult, FormData>(savePost, {});
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(initial));
  const [description, setDescription] = useState(initial?.description ?? "");
  const [coverImage, setCoverImage] = useState(initial?.coverImage ?? "");
  const [bodyImageUrl, setBodyImageUrl] = useState("");
  const [markdown, setMarkdown] = useState(initial?.markdown ?? STARTER);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [uploading, setUploading] = useState<"" | "cover" | "body">("");
  const [uploadError, setUploadError] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const bodyImageRef = useRef<HTMLInputElement>(null);

  const blocks = useMemo(() => markdownToBlocks(markdown), [markdown]);
  const words = countWords(markdown);
  const today = new Date().toISOString().slice(0, 10);

  function insert(before: string, after = "", placeholder = "") {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = markdown.slice(start, end) || placeholder;
    const next = markdown.slice(0, start) + before + selected + after + markdown.slice(end);
    setMarkdown(next);
    requestAnimationFrame(() => {
      textarea.focus();
      const cursor = start + before.length;
      textarea.setSelectionRange(cursor, cursor + selected.length);
    });
  }

  function insertBodyImageFromUrl() {
    const url = bodyImageUrl.trim();
    if (!url) {
      setUploadError("Paste an https image URL or a path like /images/blog/photo.jpg.");
      return;
    }
    if (!/^https:\/\//i.test(url) && !url.startsWith("/images/")) {
      setUploadError("Use an https:// URL or a /images/... path. Vercel Blob uploads are disabled.");
      return;
    }
    setUploadError("");
    insert(`\n![Describe the image](${url} "Caption under the image")\n`);
    setBodyImageUrl("");
  }

  async function upload(event: ChangeEvent<HTMLInputElement>, target: "cover" | "body") {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(target);
    setUploadError("");
    const data = new FormData();
    data.append("file", await shrinkImage(file));
    const result = await uploadImageAction(data);
    setUploading("");
    if (!result.url) {
      setUploadError(result.error ?? "Could not save the image. Paste an https URL instead.");
      return;
    }
    if (target === "cover") setCoverImage(result.url);
    else insert(`\n![Describe the image](${result.url} "Caption under the image")\n`);
  }

  if (state.slug && !pending) {
    return (
      <div className="mx-auto mt-10 max-w-lg rounded-2xl border border-border bg-card p-8 text-center">
        <p className="font-mono text-xs uppercase tracking-wider text-accent">Published</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">Your post is live.</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          It is on the home page, the guides page, its topic page, the sitemap, and the RSS feed.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`/blog/${state.slug}`}
            className="rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background hover:opacity-90"
          >
            View post
          </Link>
          <Link
            href="/admin"
            className="rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:border-accent"
          >
            Back to posts
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={action}>
      <input type="hidden" name="originalSlug" value={initial?.slug ?? ""} />
      <input type="hidden" name="coverImage" value={coverImage} />
      <input type="hidden" name="markdown" value={markdown} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin" className="font-mono text-xs text-muted hover:text-foreground">
            ← All posts
          </Link>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            {initial ? "Edit post" : "New post"}
          </h1>
        </div>
        <button
          type="submit"
          disabled={pending || uploading !== ""}
          className="rounded-full bg-foreground px-6 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "Publishing…" : initial ? "Save changes" : "Publish"}
        </button>
      </div>

      {state.error || uploadError ? (
        <p className="mt-4 rounded-xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm text-amber-200" role="alert">
          {state.error || uploadError}
        </p>
      ) : null}

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-5">
          <label className={label}>
            Title
            <input
              name="title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (!slugEdited) setSlug(slugify(event.target.value));
              }}
              placeholder="How to make a 3D character with AI"
              className={`${field} text-base`}
            />
          </label>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1 rounded-full border border-border p-1">
                {(["write", "preview"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTab(item)}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize ${
                      tab === item ? "bg-foreground text-background" : "text-muted hover:text-foreground"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <span className={`font-mono text-xs ${words < 600 ? "text-amber-300" : "text-muted"}`}>
                {words} words{words < 600 ? " · you can publish, but 800+ helps with Google" : ""}
              </span>
            </div>

            {tab === "write" ? (
              <>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <button type="button" className={smallButton} onClick={() => insert("\n## ", "\n", "Section heading")}>
                    Heading
                  </button>
                  <button type="button" className={smallButton} onClick={() => insert("**", "**", "bold text")}>
                    Bold
                  </button>
                  <button type="button" className={smallButton} onClick={() => insert("\n- ", "\n", "List item")}>
                    List
                  </button>
                  <button type="button" className={smallButton} onClick={() => insert("\n1. ", "\n", "First step")}>
                    Numbered
                  </button>
                  <button type="button" className={smallButton} onClick={() => insert("[", "](https://)", "link text")}>
                    Link
                  </button>
                  <button
                    type="button"
                    className={smallButton}
                    onClick={() => insert("\n```text prompt.txt\n", "\n```\n", "Your prompt or code")}
                  >
                    Code / prompt
                  </button>
                  <button type="button" className={smallButton} onClick={() => insert("\n> **Tip**: ", "\n", "A helpful tip")}>
                    Tip box
                  </button>
                  <button type="button" className={smallButton} onClick={insertBodyImageFromUrl}>
                    Insert image URL
                  </button>
                  <button
                    type="button"
                    className={smallButton}
                    disabled={uploading !== ""}
                    onClick={() => bodyImageRef.current?.click()}
                  >
                    {uploading === "body" ? "Saving…" : "Local file"}
                  </button>
                  <input
                    ref={bodyImageRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => upload(event, "body")}
                  />
                </div>
                <label className="mt-3 block text-xs font-medium text-muted">
                  Body image URL
                  <input
                    value={bodyImageUrl}
                    onChange={(event) => setBodyImageUrl(event.target.value)}
                    placeholder="https://images.unsplash.com/... or /images/blog/photo.jpg"
                    className={`${field} font-mono text-xs`}
                  />
                </label>
                <p className="mt-2 text-xs leading-5 text-muted">
                  Prefer pasted https URLs or paths under <code className="text-foreground">/images/blog/</code>. Local
                  file save only works in local development (writes into public/images/blog). Vercel Blob is not used.
                </p>
                <textarea
                  ref={textareaRef}
                  value={markdown}
                  onChange={(event) => setMarkdown(event.target.value)}
                  rows={26}
                  spellCheck
                  className={`${field} resize-y font-mono leading-6`}
                  aria-label="Article text"
                />
              </>
            ) : (
              <div className="mt-3 min-h-[30rem] rounded-xl border border-border bg-background px-5 py-2">
                <h2 className="mt-4 text-3xl font-semibold tracking-tight text-foreground">{title || "Your title"}</h2>
                <p className="mt-3 text-base leading-7 text-muted">{description}</p>
                <ArticleBody blocks={blocks} />
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-5">
          <div>
            <p className={label}>Cover image</p>
            <div className="relative mt-2 aspect-[16/9] overflow-hidden rounded-xl border border-border bg-background">
              {coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={coverImage} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center px-4 text-center text-xs text-muted">
                  Paste an https URL or /images/blog/… path
                </div>
              )}
            </div>
            <label className={`${label} mt-3`}>
              Cover image URL
              <input
                value={coverImage}
                onChange={(event) => setCoverImage(event.target.value)}
                placeholder="https://images.unsplash.com/... or /images/blog/cover.jpg"
                className={`${field} font-mono text-xs`}
              />
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              <label className={`${smallButton} inline-block cursor-pointer`}>
                {uploading === "cover" ? "Saving…" : "Local file (dev)"}
                <input type="file" accept="image/*" className="hidden" onChange={(event) => upload(event, "cover")} />
              </label>
              {coverImage ? (
                <button type="button" className={smallButton} onClick={() => setCoverImage("")}>
                  Remove
                </button>
              ) : null}
            </div>
            <p className="mt-2 text-xs leading-5 text-muted">
              Production: paste Unsplash/Supabase/static URLs. No Vercel Blob put/list/head calls.
            </p>
          </div>

          <label className={label}>
            Description
            <textarea
              name="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              placeholder="One or two sentences that make people want to read. Shown in Google and on cards."
              className={field}
            />
            <span className={`mt-1 block font-mono text-xs ${description.length > 160 ? "text-amber-300" : "text-muted"}`}>
              {description.length}/160 characters
            </span>
          </label>

          <label className={label}>
            Category
            <select name="category" defaultValue={initial?.category ?? ""} required className={field}>
              <option value="" disabled>
                Choose a category
              </option>
              {topics.map((topic) => (
                <optgroup key={topic.slug} label={topic.name}>
                  {topic.categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>

          <label className={label}>
            Tags
            <input
              name="tags"
              defaultValue={initial?.tags.join(", ") ?? ""}
              placeholder="AI Video, Prompts, Free"
              className={field}
            />
            <span className="mt-1 block text-xs text-muted">Separate with commas. Up to 6.</span>
          </label>

          <label className={label}>
            URL
            <div className="mt-2 flex items-center rounded-xl border border-border bg-background pl-3 text-sm text-muted focus-within:border-accent">
              /blog/
              <input
                name="slug"
                value={slug}
                onChange={(event) => {
                  setSlugEdited(true);
                  setSlug(event.target.value);
                }}
                className="w-full bg-transparent px-1 py-2.5 text-foreground outline-none"
              />
            </div>
          </label>

          <label className={label}>
            Publish date
            <input name="date" type="date" defaultValue={initial?.date ?? today} className={field} />
          </label>
        </aside>
      </div>
    </form>
  );
}
