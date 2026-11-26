"use client";

import { useState } from "react";

export function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code.replace(/\n$/, ""));
    } catch {
      const area = document.createElement("textarea");
      area.value = code;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-live="polite"
      className={`shrink-0 rounded-md border px-2.5 py-1 font-sans text-xs font-medium transition-colors ${
        copied
          ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-300"
          : "border-white/15 bg-white/5 text-zinc-200 hover:border-accent hover:text-accent"
      }`}
    >
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}
