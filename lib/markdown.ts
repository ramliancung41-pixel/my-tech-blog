import type { PostBlock } from "./posts";
import { extractYoutubeId } from "./youtube";

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[`*_[\]()]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function splitRow(line: string) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

const LANGUAGE_LABELS: Record<string, string> = {
  javascript: "js",
  js: "js",
  jsx: "jsx",
  typescript: "ts",
  ts: "ts",
  tsx: "tsx",
  python: "python",
  bash: "bash",
  shell: "bash",
  terminal: "bash",
  html: "html",
  css: "css",
  json: "json",
  sql: "sql",
  java: "java",
  kotlin: "kotlin",
  swift: "swift",
  dart: "dart",
  "c#": "csharp",
  csharp: "csharp",
  php: "php",
  go: "go",
  rust: "rust",
  yaml: "yaml",
  groovy: "groovy",
  ruby: "ruby",
  plaintext: "text",
  text: "text",
};

const SHELL_START = /^(\$\s|npm |npx |yarn |pnpm |bun |git |pip |pip3 |python3? |cd |mkdir |curl |brew |sudo |expo |vercel )/;
const CODE_START =
  /^(import\s|export\s|const\s|let\s|var\s|function[\s(]|return\b|class\s|interface\s|type\s+\w+\s*=|async\s|await\s|if\s*\(|else\b|for\s*\(|while\s*\(|switch\s*\(|case\s|try\s*\{|catch\s*\(|\}|\{|\)|\]|<\/?[A-Za-z!]|\/\/|\/\*|\*\/|def\s|print\(|#include|public\s|private\s|@\w+|SELECT\s|INSERT\s|CREATE\s|UPDATE\s)/;

function isShellLine(line: string) {
  return SHELL_START.test(line.trim());
}

function isCodeLine(raw: string) {
  const line = raw.trim();
  if (!line) return false;
  const words = line.split(/\s+/).length;
  if (/[.!?:]$/.test(line) && words >= 6 && !line.startsWith("//")) return false;
  if (isShellLine(line)) return true;
  if (CODE_START.test(line)) return true;
  if (/(;|\{|\}|\};|\}\);|\);|\(|\[|=>)$/.test(line)) return true;
  if (/^\s{2,}\S/.test(raw) && /[{}();=<>,:]/.test(line)) return true;
  if (/^\w[\w.]*\s*\(.*\)\s*;?$/.test(line) && words <= 4) return true;
  return false;
}

function guessLanguage(code: string) {
  if (code.split("\n").every((line) => !line.trim() || isShellLine(line) || line.trim().startsWith("#"))) return "bash";
  if (/^\s*def\s|^\s*print\(/m.test(code)) return "python";
  if (/^\s*(SELECT|INSERT|CREATE|UPDATE)\s/im.test(code)) return "sql";
  if (/<[A-Z][\w.]*[\s/>]/.test(code)) return /:\s*(string|number|boolean)\b|interface\s/.test(code) ? "tsx" : "jsx";
  if (/:\s*(string|number|boolean)\b|interface\s|type\s+\w+\s*=/.test(code)) return "ts";
  if (/^\s*</m.test(code)) return "html";
  return "js";
}

function codeFilename(language: string) {
  const ext: Record<string, string> = { bash: "terminal", text: "example.txt", python: "example.py", csharp: "Example.cs" };
  return ext[language] ?? `example.${language}`;
}

function languageLabel(line: string) {
  return LANGUAGE_LABELS[line.trim().toLowerCase()];
}

function isHeadingLine(line: string, next: string | undefined) {
  const text = line.trim();
  if (!next?.trim() || text.length > 70) return false;
  if (/[.,;:!?]$/.test(text) || !/^[A-Z0-9]/.test(text)) return false;
  if (text.split(/\s+/).length > 10) return false;
  if (isCodeLine(line) || languageLabel(text)) return false;
  const following = next.trim();
  if (!/^[A-Z0-9*"'“]/.test(following)) return false;
  return !/^\d+[.)]\s+/.test(following) && !/^[-*•]\s+/.test(following);
}

function emphasizeLabel(text: string) {
  const match = text.match(/^([^:*`[\]]{3,60}):\s+(.+)$/);
  if (!match || match[1].split(/\s+/).length > 8) return text;
  return `**${match[1]}:** ${match[2]}`;
}

export function markdownToBlocks(markdown: string): PostBlock[] {
  const lines = markdown.replace(/\r\n?/g, "\n").replace(/\t/g, "  ").split("\n");
  const blocks: PostBlock[] = [];
  const usedIds = new Set<string>();
  let paragraph: string[] = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    const text = paragraph.join(" ").trim();
    blocks.push({ type: "paragraph", text: paragraph.length === 1 ? emphasizeLabel(text) : text });
    paragraph = [];
  };

  const uniqueId = (text: string) => {
    const base = slugify(text) || "section";
    let id = base;
    let n = 2;
    while (usedIds.has(id)) id = `${base}-${n++}`;
    usedIds.add(id);
    return id;
  };

  const pushHeading = (level: 2 | 3, text: string) => {
    blocks.push({ type: "heading", level, id: uniqueId(text), text });
  };

  const nextNonBlank = (from: number) => {
    let j = from;
    while (j < lines.length && !lines[j].trim()) j++;
    return j;
  };

  const readCode = (from: number) => {
    const code: string[] = [];
    let j = from;
    while (j < lines.length) {
      if (isCodeLine(lines[j])) {
        code.push(lines[j]);
        j++;
        continue;
      }
      if (!lines[j].trim()) {
        const k = nextNonBlank(j);
        if (k < lines.length && isCodeLine(lines[k])) {
          code.push(...lines.slice(j, k));
          j = k;
          continue;
        }
      }
      break;
    }
    return { code, end: j };
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      i++;
      continue;
    }

    const fence = trimmed.match(/^```\s*([\w+#-]*)\s*(.*)$/);
    if (fence) {
      flushParagraph();
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        code.push(lines[i]);
        i++;
      }
      i++;
      const language = LANGUAGE_LABELS[fence[1].toLowerCase()] ?? (fence[1] || guessLanguage(code.join("\n")));
      blocks.push({ type: "code", language, filename: fence[2] || codeFilename(language), code: `${code.join("\n")}\n` });
      continue;
    }

    const heading = trimmed.match(/^(#{2,3})\s*(.+)$/);
    if (heading) {
      flushParagraph();
      const text = heading[2].trim();
      if (text.length <= 120) pushHeading(heading[1].length === 2 ? 2 : 3, text);
      else blocks.push({ type: "paragraph", text });
      i++;
      continue;
    }

    const label = languageLabel(trimmed);
    if (label && i + 1 < lines.length && isCodeLine(lines[nextNonBlank(i + 1)] ?? "")) {
      flushParagraph();
      const { code, end } = readCode(nextNonBlank(i + 1));
      blocks.push({ type: "code", language: label, filename: codeFilename(label), code: `${code.join("\n")}\n` });
      i = end;
      continue;
    }

    if (isCodeLine(line)) {
      const { code, end } = readCode(i);
      const codeLines = code.filter((item) => item.trim()).length;
      if (codeLines >= 2 || (codeLines === 1 && isShellLine(code[0]))) {
        flushParagraph();
        const text = code.join("\n").replace(/\n+$/, "");
        const language = guessLanguage(text);
        blocks.push({ type: "code", language, filename: codeFilename(language), code: `${text}\n` });
        i = end;
        continue;
      }
    }

    const image = trimmed.match(/^!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)$/);
    if (image) {
      flushParagraph();
      const youtubeId = extractYoutubeId(image[2]);
      if (youtubeId) {
        blocks.push({
          type: "youtube",
          id: youtubeId,
          title: image[3] || image[1] || "YouTube video",
        });
      } else {
        blocks.push({ type: "figure", src: image[2], alt: image[1], caption: image[3] || image[1] });
      }
      i++;
      continue;
    }

    const bareYoutube = extractYoutubeId(trimmed);
    if (bareYoutube && paragraph.length === 0) {
      flushParagraph();
      blocks.push({ type: "youtube", id: bareYoutube, title: "YouTube video" });
      i++;
      continue;
    }

    if (trimmed.startsWith(">")) {
      flushParagraph();
      const quote: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quote.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      const titleMatch = quote[0]?.match(/^\*\*(.+?)\*\*:?\s*(.*)$/);
      const title = titleMatch ? titleMatch[1] : "Note";
      const rest = titleMatch ? [titleMatch[2], ...quote.slice(1)] : quote;
      blocks.push({ type: "note", title, text: rest.join(" ").trim() });
      continue;
    }

    const numberedTitle = trimmed.match(/^\d+[.)]\s+(.{3,70})$/);
    if (numberedTitle && paragraph.length === 0 && isHeadingLine(numberedTitle[1], lines[i + 1])) {
      pushHeading(2, trimmed);
      i++;
      continue;
    }

    if (/^([-*•])\s+/.test(trimmed) || /^\d+[.)]\s+/.test(trimmed)) {
      flushParagraph();
      const ordered = /^\d+[.)]\s+/.test(trimmed);
      const pattern = ordered ? /^\d+[.)]\s+/ : /^[-*•]\s+/;
      const items: string[] = [];
      while (i < lines.length && pattern.test(lines[i].trim())) {
        items.push(emphasizeLabel(lines[i].trim().replace(pattern, "")));
        i++;
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }

    if (trimmed.startsWith("|") && lines[i + 1]?.trim().match(/^\|?\s*:?-{3,}/)) {
      flushParagraph();
      const headers = splitRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    if (paragraph.length === 0 && isHeadingLine(line, lines[i + 1])) {
      const major = /^(conclusion|summary|introduction|final thoughts|wrap up|key takeaways)$/i.test(trimmed);
      pushHeading(major ? 2 : 3, trimmed);
      i++;
      continue;
    }

    paragraph.push(trimmed);
    i++;
  }

  flushParagraph();
  return blocks;
}

export function countWords(markdown: string) {
  return markdown.split(/\s+/).filter(Boolean).length;
}
