import type { Metadata } from "next";

// Page metadata with a matching Open Graph block. A route that sets `openGraph`
// replaces the root one, so each page sets its own url, title and description.
export function pageMeta(
  title: string,
  description: string,
  path: string,
  ogTitle = `${title} — Swarnim Mandal`,
): Metadata {
  return {
    title,
    description,
    openGraph: {
      title: ogTitle,
      description,
      url: path,
      siteName: "Swarnim Mandal",
      locale: "en_GB",
      type: "website",
    },
  };
}
