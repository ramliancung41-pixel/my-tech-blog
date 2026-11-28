import Link from "next/link";
import type { ReactNode } from "react";
import { CopyCodeButton } from "@/components/CopyCodeButton";
import { LiteYouTube } from "@/components/LiteYouTube";
import { PostImage } from "@/components/PostImage";
import type { PostBlock } from "@/lib/posts";
import { extractYoutubeId } from "@/lib/youtube";

const CODE_KEYWORDS = new Set([
  "const",
  "let",
  "return",
  "async",
  "await",
  "function",
  "export",
  "import",
  "from",
  "if",
  "else",
  "type",
  "new",
  "class",
  "interface",
  "try",
  "catch",
  "typeof",
  "default",
  "true",
  "false",
  "null",
  "undefined",
]);

function highlightCode(code: string) {
  const pattern =
    /\/\/.*|\/\*[\s\S]*?\*\/|`(?:\\[\s\S]|[^`])*`|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|[A-Za-z_][A-Za-z0-9_]*/g;
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(code))) {
    const token = match[0];
    if (match.index > last) {
      nodes.push(<span key={`gap-${last}`}>{code.slice(last, match.index)}</span>);
    }

    let className = "";
    if (token.startsWith("//") || token.startsWith("/*")) className = "text-zinc-500";
    else if (token.startsWith("'") || token.startsWith('"') || token.startsWith("`")) {
      className = "text-emerald-300";
    } else if (CODE_KEYWORDS.has(token)) className = "text-sky-300";

    nodes.push(
      <span key={`tok-${match.index}`} className={className || undefined}>
        {token}
      </span>,
    );
    last = match.index + token.length;
  }

  if (last < code.length) nodes.push(<span key={`gap-${last}`}>{code.slice(last)}</span>);
  return nodes;
}

function RichText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g);

  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={index}
          className="rounded bg-accent/10 px-1.5 py-0.5 font-mono text-[0.9em] text-foreground"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-medium text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }

    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const label = link[1];
      const href = link[2];

      if (href.startsWith("/")) {
        return (
          <Link
            key={index}
            href={href}
            className="font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
          >
            {label}
          </Link>
        );
      }

      const external = href.startsWith("http");
      return (
        <a
          key={index}
          href={href}
          className="font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
          {...(external
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          {label}
          {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
        </a>
      );
    }

    return <span key={index}>{part}</span>;
  });
}

function HeadingAnchor({ id, text }: { id: string; text: string }) {
  return (
    <a href={`#${id}`} className="group">
      {text}
      <span
        aria-hidden="true"
        className="ml-2 font-mono text-base font-normal text-accent opacity-0 transition-opacity group-hover:opacity-100"
      >
        #
      </span>
    </a>
  );
}

export function ArticleBody({ blocks }: { blocks: PostBlock[] }) {
  let seenH2 = false;

  return (
    <div className="prose-readable mt-10 min-w-0">
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`;

        switch (block.type) {
          case "paragraph":
            return (
              <p key={key} className="mt-5 text-base text-prose first:mt-0">
                <RichText text={block.text} />
              </p>
            );
          case "heading":
            if (block.level === 2) {
              const divided = seenH2;
              seenH2 = true;
              return (
                <h2
                  key={key}
                  id={block.id}
                  className={`scroll-mt-24 text-2xl font-semibold tracking-tight text-foreground ${
                    divided ? "mt-14 border-t border-border pt-10" : "mt-12"
                  }`}
                >
                  <HeadingAnchor id={block.id} text={block.text} />
                </h2>
              );
            }

            return (
              <h3
                key={key}
                id={block.id}
                className="mt-10 scroll-mt-24 text-xl font-semibold tracking-tight text-foreground"
              >
                <HeadingAnchor id={block.id} text={block.text} />
              </h3>
            );
          case "list": {
            const ListTag = block.ordered ? "ol" : "ul";
            return (
              <ListTag
                key={key}
                className={`mt-5 space-y-2.5 pl-5 text-base text-prose ${
                  block.ordered ? "list-decimal" : "list-disc"
                }`}
              >
                {block.items.map((item) => (
                  <li key={item}>
                    <RichText text={item} />
                  </li>
                ))}
              </ListTag>
            );
          }
          case "code":
            return (
              <figure
                key={key}
                className="mt-7 overflow-hidden rounded-xl border border-border bg-code-bg"
              >
                <figcaption className="flex items-center justify-between gap-4 border-b border-border px-4 py-2.5 font-mono text-xs text-muted">
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex shrink-0 gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-300/70" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                    </span>
                    <span className="truncate">{block.filename}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="uppercase tracking-wide">{block.language}</span>
                    <CopyCodeButton code={block.code} />
                  </span>
                </figcaption>
                <pre
                  className={`overflow-x-auto p-4 font-mono text-[13px] leading-6 text-zinc-100 ${
                    block.language === "text" ? "whitespace-pre-wrap break-words" : ""
                  }`}
                >
                  <code>{block.language === "text" ? block.code : highlightCode(block.code)}</code>
                </pre>
              </figure>
            );
          case "note":
            return (
              <aside
                key={key}
                className="mt-7 rounded-r-xl border border-border border-l-2 border-l-accent bg-accent/5 px-4 py-3.5"
              >
                <p className="font-medium text-foreground">{block.title}</p>
                <p className="mt-1 text-base text-prose">
                  <RichText text={block.text} />
                </p>
              </aside>
            );
          case "table":
            return (
              <div key={key} className="mt-6 overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
                  <thead className="bg-card">
                    <tr>
                      {block.headers.map((header) => (
                        <th
                          key={header}
                          scope="col"
                          className="border-b border-border px-4 py-3 font-medium text-foreground"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row) => (
                      <tr key={row[0]} className="odd:bg-background even:bg-card">
                        {row.map((cell, cellIndex) => (
                          <td
                            key={`${row[0]}-${cellIndex}`}
                            className="border-b border-border px-4 py-3 align-top text-prose last:border-b-0"
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "figure": {
            const youtubeId = extractYoutubeId(block.src);
            if (youtubeId) {
              return (
                <figure key={key} className="mt-6">
                  <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-black">
                    <LiteYouTube id={youtubeId} title={block.alt || block.caption} />
                  </div>
                  {block.caption ? (
                    <figcaption className="mt-2 text-sm leading-6 text-muted">{block.caption}</figcaption>
                  ) : null}
                </figure>
              );
            }

            return (
              <figure key={key} className="mt-6">
                <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border">
                  <PostImage
                    src={block.src}
                    alt={block.alt}
                    sizes="(min-width: 1024px) 42rem, 100vw"
                  />
                </div>
                <figcaption className="mt-2 text-sm leading-6 text-muted">{block.caption}</figcaption>
              </figure>
            );
          }
          case "youtube":
            return (
              <figure key={key} className="mt-6">
                <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-black">
                  <LiteYouTube id={block.id} title={block.title} />
                </div>
                {block.title ? (
                  <figcaption className="mt-2 text-sm leading-6 text-muted">{block.title}</figcaption>
                ) : null}
              </figure>
            );
          case "steps":
            return (
              <ol key={key} className="mt-6 space-y-6">
                {block.items.map((item, stepIndex) => (
                  <li key={item.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3">
                    <span className="pt-0.5 font-mono text-sm text-accent">
                      {String(stepIndex + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold tracking-tight text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-base text-prose">
                        <RichText text={item.text} />
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            );
          default: {
            const unreachable: never = block;
            return unreachable;
          }
        }
      })}
    </div>
  );
}
