import { colors } from "@/lib/theme";

// UAV dashboard colours used outside Tailwind (canvas 2D, Three.js materials,
// recharts props), with status keys matching the asset status values.

export const palette = {
  ...colors,
  status: {
    NOMINAL: colors.status.nominal,
    WARNING: colors.status.warning,
    CRITICAL: colors.status.critical,
  },
} as const;

/** hex (#RRGGBB) → [r, g, b], for canvas colour maths */
export const toRgb = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

/** hex (#RRGGBB) → rgba() string, for canvas/Three.js code */
export const withAlpha = (hex: string, alpha: number) => `rgba(${toRgb(hex).join(",")},${alpha})`;

export const chart = {
  series: palette.primary,
  thermal: palette.status.WARNING,
  vibration: palette.status.CRITICAL,
  axis: palette.subtle,
  grid: palette.divider,
  tooltipBg: palette.background,
  tooltipBorder: palette.divider,
} as const;
