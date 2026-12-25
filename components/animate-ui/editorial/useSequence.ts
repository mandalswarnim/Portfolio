"use client";

import { inView } from "framer-motion";
import { RefObject, useEffect } from "react";
import { getChapterBg, subscribeChapterBg } from "@/components/home/chapterStore";

/** How long (ms) something may wait at the bottom edge of the screen before it plays anyway. */
const LINGER = 300;
/** Longer than the 500ms chapter fade in globals.css. */
const FADED = 600;

/**
 * Back and Forward return the visitor to content they have already seen, and the
 * browser scrolls down to it after the page mounts. Nothing is armed then: it
 * would be blank on arrival. One listener for the life of the site.
 */
const RETURNING = 1000;
let returnedAt = -Infinity;
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    returnedAt = performance.now();
  });
}

/**
 * Plays a CSS reveal once, when the element is on screen *and* its colour
 * chapter is showing. A chapter is invisible until the page background reaches
 * its colour, so an ordinary in-view trigger would play before anyone could
 * see it.
 *
 * The server renders everything visible. Only content nobody can see is hidden
 * ("armed"): below the fold, or in a chapter that has already faded out. So
 * nothing already painted disappears on hydration or when the browser restores
 * a scroll position. State lives in a data attribute:
 * no React renders, and no per-frame work.
 *
 * With `amount` (0–1) it waits until that share of the element has scrolled in,
 * instead of playing at the bottom edge.
 */
export default function useSequence(ref: RefObject<HTMLElement | null>, amount?: number) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.IntersectionObserver) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (performance.now() - returnedAt < RETURNING) return;

    const home = el.closest<HTMLElement>("[data-bg]");
    const bg = home?.dataset.bg;
    let seen = false;
    let frame = 0;
    let linger: ReturnType<typeof setTimeout> | undefined;
    let stops: (() => void)[] = [];
    const stop = () => {
      cancelAnimationFrame(frame);
      clearTimeout(linger);
      stops.forEach((s) => s());
      stops = [];
    };
    const show = () => {
      el.dataset.seq = "shown";
      stop();
    };
    const attempt = () => {
      const current = getChapterBg();
      if (seen && (!bg || !current || bg === current)) show();
    };
    const see = () => {
      seen = true;
      attempt();
      return () => {}; // Keeps inView watching, for a second visit.
    };

    const arm = () => {
      el.dataset.seq = "armed";
      // Everything above the viewport counts as seen, so a fast scroll never leaves a gap behind it.
      const triggers = amount
        ? [
            inView(
              el,
              () => {
                see();
                return () => {
                  seen = false;
                };
              },
              { margin: "100000px 0px 0px 0px", amount },
            ),
          ]
        : [
            // Normally plays once it is properly on screen…
            inView(el, see, { margin: "100000px 0px -10% 0px" }),
            // …but if the page comes to rest with it at the very bottom edge, it plays there too.
            inView(
              el,
              () => {
                linger = setTimeout(see, LINGER);
                return () => {
                  clearTimeout(linger);
                  seen = false;
                };
              },
              { margin: "100000px 0px 0px 0px" },
            ),
          ];
      stops = [
        ...triggers,
        // A frame later: after a jump, `seen` still describes the old scroll position.
        subscribeChapterBg(() => {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(attempt);
        }),
      ];
      // Keyboard focus must never land on something invisible.
      el.addEventListener("focusin", show);
      stops.push(() => el.removeEventListener("focusin", show));
    };

    if (el.getBoundingClientRect().top >= window.innerHeight) {
      arm();
    } else if (home) {
      // Already on screen. <Chapters> publishes its colour in a layout effect, before this
      // runs. If this chapter isn't the one showing, wait for its fade-out, then check that
      // it really is invisible: it may have been scrolled to or focused in the meantime.
      const current = getChapterBg();
      if (!current || current === bg) return;
      const timer = setTimeout(() => {
        if (getChapterBg() !== bg && getComputedStyle(home).opacity === "0") arm();
      }, FADED);
      stops = [() => clearTimeout(timer)];
    }

    return () => {
      stop();
      delete el.dataset.seq;
    };
  }, [ref, amount]);
}
