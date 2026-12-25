"use client";

import { createContext, ReactNode, useContext, useLayoutEffect, useRef, useState } from "react";
import { setChapterBg } from "@/components/home/chapterStore";
import { colors } from "@/lib/theme";

/**
 * Homepage colour chapters. Any descendant with `data-bg="#hex"` becomes a
 * chapter: while it holds the middle of the viewport, the page background
 * eases to its colour, and its optional `data-card` index is published so
 * the travelling card can follow along.
 *
 * Section text is coloured for its own chapter, so chapters whose colour is
 * not the current page background are faded out (see `[data-chapters-ready]`
 * in globals.css) and fade in with the background instead of showing, say,
 * white text on cream.
 *
 * The active chapter is always worked out from where things are now, never
 * from which events happened to fire, so any jump ends on the right one.
 */

type Chapter = { bg: string; card: number };
const ChapterContext = createContext<Chapter>({ bg: colors.background, card: 0 });
export const useChapter = () => useContext(ChapterContext);

/** Shortest time between two colour changes, so racing past several chapters doesn't strobe. */
const MIN_HOLD = 200;

/** The chapter on the middle line, or the closest one (the line can fall in the footer). */
function chapterAtMiddle(els: HTMLElement[]) {
  const view = window.innerHeight;
  const middle = view / 2;
  const boxes = els.map((el) => el.getBoundingClientRect());

  // On tall screens the last chapter can stop short of the middle line, so
  // reaching the end of the page selects it.
  const end = document.documentElement.scrollHeight - view;
  const last = els.length - 1;
  if (window.scrollY > 0 && window.scrollY >= end - 2 && boxes[last].top > middle) return last;

  const gaps = boxes.map((b) => Math.max(b.top - middle, middle - b.bottom, 0));
  return gaps.indexOf(Math.min(...gaps));
}

export default function Chapters({ children, initial }: { children: ReactNode; initial: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState<Chapter>({ bg: initial, card: 0 });

  // A layout effect, so the colour is known before any reveal inside decides
  // whether to play, and the page being left clears its colour before this sets one.
  useLayoutEffect(() => {
    const root = ref.current!;
    let current: Chapter | undefined;
    let changedAt = -Infinity;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let focused: Element | null = null;

    const update = () => {
      const els = [...root.querySelectorAll<HTMLElement>("[data-bg]")];
      if (!els.length) return;

      let index = -1;
      if (focused) {
        const box = focused.getBoundingClientRect();
        const home = focused.closest<HTMLElement>("[data-bg]");
        if (home && box.bottom > 0 && box.top < window.innerHeight) index = els.indexOf(home);
      }
      if (index < 0) index = chapterAtMiddle(els);

      const bg = els[index].dataset.bg!;
      // A chapter without a card keeps the last one before it.
      const card = Number(els.slice(0, index + 1).findLast((el) => el.dataset.card !== undefined)?.dataset.card ?? 0);

      if (current?.bg !== bg || current.card !== card) {
        const wait = changedAt + MIN_HOLD - performance.now();
        if (wait > 0) {
          clearTimeout(timer);
          timer = setTimeout(update, wait);
          return;
        }
        if (current) {
          changedAt = performance.now();
          root.style.backgroundColor = bg;
        } else {
          // Loading part-way down the page: start on the colour, don't travel to it.
          root.style.transition = "none";
          root.style.backgroundColor = bg;
          void getComputedStyle(root).backgroundColor;
          root.style.transition = "";
        }
        current = { bg, card };
        // Written here rather than rendered, so text, background and the fixed header change in one frame.
        setChapterBg(bg);
        setChapter((prev) => (prev.bg === bg && prev.card === card ? prev : { bg, card }));
      }
      els.forEach((el) => el.toggleAttribute("data-on", el.dataset.bg === bg));
      root.toggleAttribute("data-chapters-ready", true);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };

    // Keyboard focus can sit in a chapter that never reaches the middle line.
    // While it is on screen its chapter wins, until the visitor scrolls by hand.
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as Element;
      focused = target.matches(":focus-visible") ? target : null;
      schedule();
    };
    const release = () => {
      if (!focused) return;
      focused = null;
      schedule();
    };

    update();
    const passive = { passive: true };
    // Images, fonts and disclosures move chapters without any scrolling.
    const ro = new ResizeObserver(schedule);
    ro.observe(root);
    window.addEventListener("scroll", schedule, passive);
    window.addEventListener("resize", schedule);
    window.addEventListener("wheel", release, passive);
    window.addEventListener("touchmove", release, passive);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", release);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      ro.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchmove", release);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", release);
      setChapterBg(null);
    };
  }, []);

  return (
    <ChapterContext.Provider value={chapter}>
      {/* A CSS transition picks up from the colour on screen when a chapter change is reversed half-way,
          and follows the reduced-motion preference live. The fast start keeps up with the header, which swaps at once. */}
      <div
        ref={ref}
        style={{ backgroundColor: initial }}
        className="overflow-x-clip motion-safe:transition-[background-color] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        {children}
      </div>
    </ChapterContext.Provider>
  );
}
