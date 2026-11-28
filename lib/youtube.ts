const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "www.youtu.be",
]);

export function extractYoutubeId(input: string): string | null {
  const raw = input.trim();
  if (/^[\w-]{11}$/.test(raw)) return raw;

  try {
    const url = new URL(raw);
    if (!YOUTUBE_HOSTS.has(url.hostname)) return null;

    if (url.hostname === "youtu.be" || url.hostname === "www.youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id && /^[\w-]{11}$/.test(id) ? id : null;
    }

    const embed = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{11})/);
    if (embed) return embed[1];

    const fromQuery = url.searchParams.get("v");
    return fromQuery && /^[\w-]{11}$/.test(fromQuery) ? fromQuery : null;
  } catch {
    return null;
  }
}

export function youtubeThumbnailUrl(id: string) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}
