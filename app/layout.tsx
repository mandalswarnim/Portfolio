import type { Metadata } from "next";
import { Archivo_Black, Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MotionProvider from "@/components/animations/MotionProvider";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { BLOG_ENABLED } from "@/lib/blog";
import { GITHUB_URL, LINKEDIN_URL, SITE_URL } from "@/lib/site";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const archivo = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-archivo",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Swarnim Mandal — AI / Software Engineer", template: "%s — Swarnim Mandal" },
  // Resolved against each route's own path.
  alternates: {
    canonical: "./",
    ...(BLOG_ENABLED && {
      types: { "application/rss+xml": [{ url: "/blog/feed.xml", title: "Swarnim Mandal — Blog" }] },
    }),
  },
  description:
    "AI / software engineer in London building AI products that run in production: voice agents, predictive models and full-stack apps. MSc Software Engineering (Distinction), University of West London.",
  keywords:
    "Swarnim Mandal, Software Engineer, Full-Stack Developer, Machine Learning, AI, Data Analysis, Python, React, Django, TensorFlow, London",
  authors: [{ name: "Swarnim Mandal" }],
  openGraph: {
    title: "Swarnim Mandal — AI / Software Engineer",
    description:
      "I build AI products that run in production: voice agents, predictive models and full-stack apps. London, UK.",
    url: SITE_URL,
    siteName: "Swarnim Mandal",
    locale: "en_GB",
    type: "website",
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Swarnim Mandal",
  url: SITE_URL,
  jobTitle: "AI / Software Engineer",
  address: { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "University of West London" },
  sameAs: [GITHUB_URL, LINKEDIN_URL],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${playfair.variable} ${inter.variable} ${archivo.variable}`}
    >
      <body className="antialiased bg-background text-foreground font-sans">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-charcoal focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <MotionProvider>
          <Header />
          <main id="main" className="pt-20">
            {children}
          </main>
          <Footer />
        </MotionProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
