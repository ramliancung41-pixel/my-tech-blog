export const site = {
  name: "CodeAndBuild",
  title: "CodeAndBuild | Programming & Tech Guides",
  description:
    "Free step-by-step guides for Next.js, AI coding, AI video, and game development, with code and prompts you can use today.",
  url: "https://codeandbuild.tech",
  email: "privacy@codeandbuild.tech",
  contactEmail: "contact@codeandbuild.tech",
};

export const siteNav = [
  { href: "/", label: "Home" },
  { href: "/blog", label: "Guides" },
  { href: "/tools/code-generator", label: "Tools" },
  { href: "https://app.codeandbuild.tech/generator", label: "AI Generator" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
] as const;

export function absoluteUrl(path = "/") {
  return new URL(path, site.url).toString();
}
