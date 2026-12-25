"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useLayoutEffect, useRef } from "react";
import { distance, duration, ease, useReducedMotion } from "./motion";

// Only written by client effects. Survives a top-level template remount and
// distinguishes hydration (including Strict Mode replays) from a new route.
let committedPath: string | undefined;

export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const page = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const previous = committedPath;
    committedPath = pathname;
    if (reduced || !previous || previous === pathname || !page.current?.animate) return;

    // Animate the existing wrapper without keying nested layouts or leaving
    // a transform that would change the containing block of fixed elements.
    const entrance = page.current.animate(
      [
        { opacity: 0.78, transform: `translateY(${distance.route}px)` },
        { opacity: 1, transform: "none" },
      ],
      { duration: duration.standard * 1000, easing: `cubic-bezier(${ease.join(",")})` },
    );
    return () => entrance.cancel();
  }, [pathname, reduced]);

  return <div ref={page}>{children}</div>;
}
