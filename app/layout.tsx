import type { Metadata } from "next";
import { Archivo_Black, Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import "@/components/animate-ui/shared/controls.css";
import { duration, ease } from "@/components/animations/tokens";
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
  // Only a few /uav headings use it, so don't preload it on every page.
  preload: false,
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
    "AI / software engineer in London building AI products that run in production: voice agents, predictive models and full-stack apps.",
  keywords:
    "Swarnim Mandal, Software Engineer, Full-Stack Developer, Machine Learning, AI, Data Analysis, Python, React, Django, TensorFlow, London",
  authors: [{ name: "Swarnim Mandal" }],
  openGraph: {
    title: "Swarnim Mandal — AI / Software Engineer",
    description:
      "I build AI products that run in production: voice agents, predictive models and full-stack apps. London, UK.",
    url: "/",
    siteName: "Swarnim Mandal",
    locale: "en_GB",
    type: "website",
  },
};

// Other pages' JSON-LD refers to this Person by its @id.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: "Swarnim Mandal",
  url: SITE_URL,
  jobTitle: "AI / Software Engineer",
  address: { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "University of West London" },
  sameAs: [GITHUB_URL, LINKEDIN_URL],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "Swarnim Mandal",
  url: SITE_URL,
  publisher: { "@id": `${SITE_URL}/#person` },
};

// Pass the same timing values to CSS interactions without a client effect.
const motionStyle = {
  "--ease-out": `cubic-bezier(${ease.join(",")})`,
  "--duration-micro": `${duration.micro}s`,
  "--duration-standard": `${duration.standard}s`,
  "--duration-headline": `${duration.headline}s`,
} as React.CSSProperties;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-GB"
      style={motionStyle}
      data-scroll-behavior="smooth"
      className={`${playfair.variable} ${inter.variable} ${archivo.variable}`}
    >
      <body className="antialiased bg-background text-foreground font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([personJsonLd, websiteJsonLd]) }}
        />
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
