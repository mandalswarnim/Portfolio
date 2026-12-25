import { ImageResponse } from "next/og";
import { colors } from "@/lib/theme";

export const OG_SIZE = { width: 1200, height: 630 };

// Shared social-card layout for app/**/opengraph-image.tsx, using the site palette.
export function ogImage({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: colors.background,
        color: colors.foreground,
        fontFamily: "serif",
      }}
    >
      <div
        style={{
          fontSize: 26,
          letterSpacing: 4,
          textTransform: "uppercase",
          color: colors.primary,
          fontFamily: "sans-serif",
        }}
      >
        {eyebrow}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05 }}>{title}</div>
        <div style={{ fontSize: 32, color: colors.muted, fontFamily: "sans-serif" }}>{subtitle}</div>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 24,
          color: "#9B9088",
          fontFamily: "sans-serif",
          borderTop: `2px solid ${colors.divider}`,
          paddingTop: 28,
        }}
      >
        <span>Swarnim Mandal</span>
        <span>swarnimmandal.me</span>
      </div>
    </div>,
    OG_SIZE,
  );
}
