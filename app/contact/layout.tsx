import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

// page.tsx is a client component, so its metadata lives here.
export const metadata: Metadata = pageMeta(
  "Contact",
  "Get in touch about software, backend and AI engineering roles, freelance projects or the AI Receptionist.",
  "/contact",
);

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
