import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { ConsentBanner } from "@/components/ConsentBanner";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://codeandbuild.tech"),
  title: {
    default: "CodeAndBuild | Programming & Tech Guides",
    template: "%s | CodeAndBuild",
  },
  description:
    "Free step-by-step guides for Next.js, AI coding, AI video, and game development, with code and prompts you can use today.",
  keywords: [
    "Next.js tutorial",
    "React",
    "AI coding",
    "Cursor",
    "AI video",
    "AI image prompts",
    "Supabase",
    "Blender to Unity",
    "Web Development",
    "Tech Blog",
  ],
  authors: [{ name: "Ram Lian Cung", url: "https://codeandbuild.tech" }],
  creator: "Ram Lian Cung",
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": "/rss.xml",
    },
  },
  icons: {
    icon: "/images/logo.png",
    shortcut: "/images/logo.png",
    apple: "/images/logo.png",
  },
  openGraph: {
    title: "CodeAndBuild | Programming & Tech Guides",
    description:
      "Free step-by-step guides for Next.js, AI coding, AI video, and game development, with code and prompts you can use today.",
    url: "https://codeandbuild.tech",
    siteName: "CodeAndBuild",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
  },
  verification: {
    google: "5QlGQG1PtSVByxl4uhnxf4czNl3BMhIpPiSD33xbvHk",
  },
  other: {
    "google-adsense-account": "ca-pub-1013229164425062",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#08090D" },
    { media: "(prefers-color-scheme: dark)", color: "#08090D" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <Navbar />
        <main id="content" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer />
        <ConsentBanner />
        <Analytics />
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1013229164425062"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
