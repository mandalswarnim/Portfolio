import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/seo";

// page.tsx is a client component, so its metadata lives here.
export const metadata: Metadata = pageMeta(
  "Model Lab",
  "Architecture comparison with RMSE, PHM 2008 score, training curves, and per-asset prediction overlays.",
  "/uav/lab",
  "Model Lab — UAV Digital Twin — Swarnim Mandal",
);

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
