export const site = {
  name: "CodeAndBuild",
  title: "CodeAndBuild | Programming & Tech Guides",
  description:
    "Free step-by-step guides for Next.js, AI coding, AI video, and game development, with code and prompts you can use today.",
  url: "https://codeandbuild.tech",
  email: "privacy@codeandbuild.tech",
  contactEmail: "contact@codeandbuild.tech",
  studioUrl: "https://app.codeandbuild.tech/generator",
  studioLabel: "Cut45 Studio",
};

/** Primary header links — keep short for a premium nav. */
export const siteNav = [
  { href: "/", label: "Home" },
  { href: "/blog", label: "Blog" },
  { href: "/services", label: "Services" },
  { href: "https://app.codeandbuild.tech/generator", label: "Cut45 Studio" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export function absoluteUrl(path = "/") {
  return new URL(path, site.url).toString();
}
