import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { getPosts } from "@/lib/content";
import { absoluteUrl, site } from "@/lib/site";
import { topics } from "@/lib/topics";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "CodeAndBuild is a full-stack web development and AI integration studio run by Ram Lian Cung. Learn what we build, our mission, how we write our guides, and how to reach us.",
  alternates: {
    canonical: "/about",
  },
};

const services = [
  {
    title: "Full-stack web development",
    text: "Fast, search-friendly websites and web apps built with Next.js, React, TypeScript, Tailwind CSS, Supabase, and Postgres, deployed on Vercel.",
  },
  {
    title: "AI integration",
    text: "AI features wired into real products: chat and text generation, image and video generation pipelines, voiceover, and AI-assisted tools with secure server-side API keys.",
  },
  {
    title: "AI content and creative workflows",
    text: "Prompt systems, character sheets, and image-to-video workflows for creators who want consistent, original visuals.",
  },
  {
    title: "Game and 3D prototypes",
    text: "Blender modeling and Unity prototypes for small games and interactive 3D scenes on the web.",
  },
];

const standards = [
  "Every guide is written to solve one real problem, with code or prompts you can use the same day.",
  "Code samples are written for the versions named in the guide, and secrets are never placed in client-side code.",
  "We use AI tools to help draft, illustrate, and check some guides. All cover images are AI-generated and show fictional people and places.",
  "When a guide is wrong or out of date, we correct it. Readers can report errors through the contact form.",
  "Advertising never decides what we write. Ads are served by Google AdSense and are clearly separate from guide content.",
];

export const revalidate = 300;

export default async function AboutPage() {
  const postCount = (await getPosts()).length;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `About ${site.name}`,
    url: absoluteUrl("/about"),
    mainEntity: {
      "@type": "Organization",
      name: site.name,
      url: site.url,
      logo: absoluteUrl("/images/logo.png"),
      description: site.description,
      founder: { "@type": "Person", name: "Ram Lian Cung" },
      knowsAbout: ["Next.js", "React", "TypeScript", "Supabase", "AI integration", "AI video generation", "Unity", "Blender"],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        url: absoluteUrl("/contact"),
        availableLanguage: ["English"],
      },
    },
  };

  const link =
    "font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent";

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <JsonLd data={jsonLd} />
      <p className="font-mono text-sm text-accent">~/about</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        About <span className="text-gradient">CodeAndBuild.</span>
      </h1>
      <p className="mt-6 text-lg leading-8 text-prose">
        CodeAndBuild is a full-stack web development and AI integration studio, and a free publication where we share
        what we learn while building. It is founded and run by Ram Lian Cung.
      </p>

      <h2 className="mt-12 text-2xl font-semibold tracking-tight text-foreground">Our mission</h2>
      <p className="mt-4 text-base leading-7 text-prose">
        Make modern web development and AI practical for everyone who builds. We turn the tools we use every day into
        clear, step-by-step guides, so a student, a solo creator, or a small team can ship real projects without
        expensive courses.
      </p>

      <h2 className="mt-12 text-2xl font-semibold tracking-tight text-foreground">What we do</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {services.map((service) => (
          <div key={service.title} className="rounded-2xl border border-border bg-card p-5">
            <h3 className="text-base font-semibold text-foreground">{service.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{service.text}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-2xl font-semibold tracking-tight text-foreground">What we publish</h2>
      <p className="mt-4 text-base leading-7 text-prose">
        The site has <Link href="/blog" className={link}>{postCount} free guides</Link> across four topics:{" "}
        {topics.map((topic, index) => (
          <span key={topic.slug}>
            <Link href={`/topics/${topic.slug}`} className={link}>
              {topic.name}
            </Link>
            {index < topics.length - 2 ? ", " : index === topics.length - 2 ? ", and " : "."}
          </span>
        ))}{" "}
        We also build free tools you can use in your browser, including the{" "}
        <Link href="/tools/code-generator" className={link}>code generator</Link>, the{" "}
        <Link href="/tools/glass-login" className={link}>glass 3D login demo</Link>, and the{" "}
        <a href="https://app.codeandbuild.tech/generator" className={link}>AI Generator</a>.
      </p>

      <h2 className="mt-12 text-2xl font-semibold tracking-tight text-foreground">Who writes the guides</h2>
      <p className="mt-4 text-base leading-7 text-prose">
        Ram Lian Cung builds web apps, AI tools, and game prototypes, and runs CodeAndBuild. The guides come from that
        hands-on work: the same Next.js stack, Supabase setup, AI APIs, and Blender-to-Unity pipeline described on this
        site are the ones used to build it. Guides are published under the CodeAndBuild Team byline.
      </p>

      <h2 className="mt-12 text-2xl font-semibold tracking-tight text-foreground">Editorial standards</h2>
      <ul className="mt-4 space-y-3">
        {standards.map((item) => (
          <li key={item} className="flex gap-3 text-base leading-7 text-prose">
            <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            {item}
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-2xl font-semibold tracking-tight text-foreground">Contact us</h2>
      <div className="mt-4 rounded-2xl border border-border bg-card p-6">
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-mono text-xs uppercase tracking-wider text-muted">Studio</dt>
            <dd className="mt-1 text-foreground">{site.name}</dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase tracking-wider text-muted">Founder</dt>
            <dd className="mt-1 text-foreground">Ram Lian Cung</dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase tracking-wider text-muted">Website</dt>
            <dd className="mt-1">
              <a href={site.url} className={link}>codeandbuild.tech</a>
            </dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase tracking-wider text-muted">Message us</dt>
            <dd className="mt-1">
              <Link href="/contact" className={link}>Contact form</Link>
              <span className="text-muted"> · replies by email</span>
            </dd>
          </div>
        </dl>
        <p className="mt-5 text-sm leading-6 text-muted">
          Use the form for project inquiries, guide corrections, feedback, and privacy requests. Read our{" "}
          <Link href="/privacy-policy" className={link}>Privacy Policy</Link> and{" "}
          <Link href="/terms" className={link}>Terms of Service</Link> to see how the site works.
        </p>
      </div>
    </div>
  );
}
