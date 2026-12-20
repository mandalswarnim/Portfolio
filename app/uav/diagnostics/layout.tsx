import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/seo";

// page.tsx is a client component, so its metadata lives here.
export const metadata: Metadata = pageMeta(
  "Diagnostics",
  "Interactive 3D wireframe with anomaly highlighting, Transformer attention heatmap, and prescriptive maintenance recommendations.",
  "/uav/diagnostics",
  "Diagnostics — UAV Digital Twin — Swarnim Mandal",
);

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
