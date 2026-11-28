const LOCAL_PREFIXES = ["/images/", "/media/"] as const;

const OPTIMIZED_HOSTS = new Set([
  "images.unsplash.com",
  "i.ytimg.com",
  "img.youtube.com",
]);

export function isLocalImageSrc(src: string) {
  return LOCAL_PREFIXES.some((prefix) => src.startsWith(prefix));
}

export function isHttpsImageUrl(src: string) {
  try {
    const url = new URL(src);
    return url.protocol === "https:" && Boolean(url.hostname);
  } catch {
    return false;
  }
}

/** Cover/body images: site-local path or https URL (no Blob uploads). */
export function isAllowedImageSrc(src: string) {
  const value = src.trim();
  if (!value) return false;
  if (isLocalImageSrc(value)) return true;
  return isHttpsImageUrl(value);
}

export function canOptimizeWithNextImage(src: string) {
  if (src.startsWith("/")) return true;
  try {
    const host = new URL(src).hostname;
    if (OPTIMIZED_HOSTS.has(host)) return true;
    if (host.endsWith(".supabase.co")) return true;
    return false;
  } catch {
    return false;
  }
}
