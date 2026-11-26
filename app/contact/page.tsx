import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Message CodeAndBuild about a guide, a correction, a project inquiry, feedback, or a privacy question. We reply by email.",
  alternates: {
    canonical: "/contact",
  },
};

const reasons = [
  { label: "Guides and corrections", detail: "Spotted an error or want a topic covered? Include the page URL." },
  { label: "Projects", detail: "Web development or AI integration work. Tell us what you want to build." },
  { label: "Privacy requests", detail: "Start the subject with \"Privacy\" to access or delete a message you sent." },
];

export default function ContactPage() {
  const link =
    "font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-mono text-sm text-accent">~/contact</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
        Contact <span className="text-gradient">CodeAndBuild.</span>
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
        Send feedback, a correction, a project inquiry, or a privacy question. Your message goes straight to our inbox,
        and we reply to the email address you enter.
      </p>
      <div className="mt-6 max-w-3xl space-y-4 text-base leading-7 text-prose">
        <p>
          CodeAndBuild is run by Ram Lian Cung. We read every message about guide errors, topic requests, studio
          work, and privacy. Include the page URL when you report a mistake so we can fix it quickly.
        </p>
        <p>
          Advertising on this site is served by Google AdSense. Questions about cookies, personalized ads, or data
          requests are answered under our{" "}
          <Link href="/privacy-policy" className={link}>
            Privacy Policy
          </Link>
          . Site rules are in the{" "}
          <Link href="/terms" className={link}>
            Terms of Service
          </Link>
          .
        </p>
      </div>
      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <ContactForm />
        <aside className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">What to send</p>
          <ul className="mt-4 space-y-5">
            {reasons.map((item) => (
              <li key={item.label}>
                <p className="text-sm font-medium text-foreground">{item.label}</p>
                <p className="mt-1 text-sm leading-6 text-prose">{item.detail}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 border-t border-border pt-4 text-sm leading-6 text-muted">
            Messages are handled as described in our{" "}
            <Link href="/privacy-policy" className={link}>
              Privacy Policy
            </Link>
            .
          </p>
        </aside>
      </div>
      <section className="mt-14 max-w-3xl">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Before you write</h2>
        <ul className="mt-4 space-y-3 text-base leading-7 text-prose">
          <li>
            Check the{" "}
            <Link href="/blog" className={link}>
              guides index
            </Link>{" "}
            and topic pages; many how-to answers are already published there.
          </li>
          <li>
            For advertising opt-out, use{" "}
            <a href="https://adssettings.google.com" className={link} rel="noopener noreferrer" target="_blank">
              Google Ads Settings
            </a>{" "}
            or the choices described in the Privacy Policy.
          </li>
          <li>We reply in English. Typical response time is a few business days.</li>
        </ul>
      </section>
    </div>
  );
}
