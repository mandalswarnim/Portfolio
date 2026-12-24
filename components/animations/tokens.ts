/** Shared by server-rendered CSS variables and client-side Motion components.
 * Times are seconds, translation distances are CSS pixels. */
export const ease = [0.22, 1, 0.36, 1] as const;
export const duration = { micro: 0.2, standard: 0.32, reveal: 0.56, headline: 0.7 } as const;
export const stagger = 0.07;
export const distance = { route: 8, item: 14, reveal: 20 } as const;

export const spring = {
  highlight: { type: "spring", stiffness: 480, damping: 36, mass: 0.8 },
  progress: { type: "spring", stiffness: 320, damping: 30, mass: 0.55 },
} as const;
