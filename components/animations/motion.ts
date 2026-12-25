"use client";

import { useSyncExternalStore } from "react";

export * from "./tokens";

let preference: MediaQueryList | undefined;
const getPreference = () => (preference ??= window.matchMedia("(prefers-reduced-motion: reduce)"));

function subscribe(onChange: () => void) {
  const media = getPreference();
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

const readPreference = () => getPreference().matches;
const serverPreference = () => true;

/** Start with static markup on the server and during hydration. */
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, readPreference, serverPreference);
}
