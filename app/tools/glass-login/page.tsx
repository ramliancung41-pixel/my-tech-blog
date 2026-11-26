import type { Metadata } from "next";
import Link from "next/link";
import { GlassLogin } from "@/components/GlassLogin";
import { ShareBar } from "@/components/ShareBar";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Glass 3D login",
  description:
    "Try a glassmorphism login card with pointer tilt. The demo stays in your browser and does not create an account.",
  alternates: {
    canonical: "/tools/glass-login",
  },
};

export default function GlassLoginPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-mono text-sm text-accent">~/tools/glass-login</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
        A login card with <span className="text-gradient">glass and depth.</span>
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
        Tilt follows your pointer. The layers behind the card are the 3D part. Continue checks the email and length on this page, then clears the password.
      </p>
      <div className="mt-10">
        <GlassLogin />
      </div>
      <p className="mt-6 text-sm leading-6 text-muted">
        The build notes, including the tilt math and the glass CSS, are in{" "}
        <Link
          href="/blog/glass-3d-login-nextjs"
          className="font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
        >
          the glass login guide
        </Link>
        .
      </p>
      <div className="mt-8 rounded-2xl border border-border bg-card p-6">
        <ShareBar
          url={absoluteUrl("/tools/glass-login")}
          title="Try this glass 3D login card. Move your pointer and it tilts."
          image={absoluteUrl("/images/glass-login-3d.jpg")}
          label="Share this demo"
        />
      </div>
    </div>
  );
}
