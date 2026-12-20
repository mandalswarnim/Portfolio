import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/seo";

// page.tsx is a client component, so its metadata lives here.
export const metadata: Metadata = pageMeta(
  "Armory",
  "Interactive 3D carousel of all UAV and missile platforms. Inspect health, Remaining Useful Life, and select an asset to deploy.",
  "/uav/armory",
  "Armory — UAV Digital Twin — Swarnim Mandal",
);

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
