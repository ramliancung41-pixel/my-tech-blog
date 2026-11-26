"use client";

import { deletePost } from "@/app/admin/actions";

export function DeleteButton({ slug, title }: { slug: string; title: string }) {
  return (
    <form
      action={deletePost}
      onSubmit={(event) => {
        if (!window.confirm(`Delete "${title}"? This removes it from the website.`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="slug" value={slug} />
      <button
        type="submit"
        className="rounded-full border border-red-400/40 px-3 py-1.5 text-xs font-medium text-red-300 transition-colors hover:bg-red-400/10"
      >
        Delete
      </button>
    </form>
  );
}
