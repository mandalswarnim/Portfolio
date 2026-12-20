import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/seo";
import AppBootstrap from "@/components/uav/AppBootstrap";
import UavNav from "@/components/uav/UavNav";

const description =
  "Deep-learning predictive maintenance digital twin: LSTM, Transformer and 1D-CNN models forecast Remaining Useful Life on NASA C-MAPSS and a UAV fleet.";

export const metadata: Metadata = {
  ...pageMeta("UAV Predictive Maintenance — Digital Twin", description, "/uav"),
  title: { default: "UAV Predictive Maintenance — Digital Twin", template: "%s — UAV Digital Twin — Swarnim Mandal" },
};

export default function UavLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppBootstrap />
      <UavNav />
      {children}
    </>
  );
}
