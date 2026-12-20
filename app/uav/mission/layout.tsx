import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/seo";

// page.tsx is a client component, so its metadata lives here.
export const metadata: Metadata = pageMeta(
  "Mission",
  "Tactical view with live radar sweep, streaming sensor telemetry, and dynamic Remaining Useful Life forecasting.",
  "/uav/mission",
  "Mission — UAV Digital Twin — Swarnim Mandal",
);

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
