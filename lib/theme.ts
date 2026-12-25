/**
 * The brand colours, defined once. tailwind.config.ts turns them into classes
 * (`bg-accent`) and `theme("colors.accent")` for CSS files; TypeScript imports
 * them from here. This reaches client bundles, so keep it to plain values.
 *
 * app/globals.css repeats four of them in `[data-bg="#..."]` selectors, which
 * can't read variables: change those too.
 */
export const colors = {
  background: "#FAF8F4", // cream
  foreground: "#1C1612",
  surface: "#F0EBE3",
  divider: "#E2D9CE",
  primary: "#2D5FA3", // steel blue
  charcoal: "#1E1E1E",
  accent: "#C9F27A", // lime
  muted: "#6B6259",
  subtle: "#736960",
  status: {
    nominal: "#4A7C59",
    warning: "#A8741A",
    critical: "#A63D2F",
  },
} as const;
