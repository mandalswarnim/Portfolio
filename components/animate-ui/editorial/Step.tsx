import type { CSSProperties, ElementType, ReactNode } from "react";
import styles from "./editorial.module.css";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

/** One beat inside a <Sequence>: a short rise and fade, `i` stagger intervals after the start. */
export function Step({
  i = 0,
  as: Tag = "div",
  className = "",
  children,
}: {
  i?: number;
  as?: ElementType;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag className={`${styles.step} ${className}`} style={order(i)}>
      {children}
    </Tag>
  );
}

/**
 * Glides in sideways inside a <Sequence>, turning slightly as it lands. `x` (a
 * CSS length, negative from the left) and `turn` (a CSS angle) are where it
 * starts from; both may use custom properties, so CSS can vary them by screen
 * size. Uses only `translate`, `rotate` and `opacity`: a `transform` belongs on a child.
 */
export function Slide({
  i = 0,
  x,
  turn = "0deg",
  className = "",
  children,
}: {
  i?: number;
  x: string;
  turn?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`${styles.slide} ${className}`}
      style={{ ...order(i), "--slide-x": x, "--slide-turn": turn } as CSSProperties}
    >
      {children}
    </div>
  );
}

/** Masked heading text for inside a <Sequence>, one entry per visual line. */
export function MaskLines({ lines, i = 0 }: { lines: ReactNode[]; i?: number }) {
  return lines.map((line, n) => (
    <span key={n} className={styles.lineMask}>
      <span className={styles.mask} style={order(i + n)}>
        {line}
      </span>
    </span>
  ));
}

/** Masked heading text for titles that wrap on their own: staggers word by word, never by character. */
export function Words({ text, i = 0 }: { text: string; i?: number }) {
  return text.split(" ").map((word, n) => (
    <span key={n}>
      {n > 0 && " "}
      <span className={styles.wordMask}>
        <span className={styles.mask} style={order(i + n * 0.7)}>
          {word}
        </span>
      </span>
    </span>
  ));
}

/**
 * Above-the-fold entrance. Pure CSS from the first paint, so it neither waits
 * for hydration nor replays after it. `delay` is in seconds. "settle" adds a
 * slight scale, for cards; "lift" moves without fading, for blocks holding a
 * page's largest image, which should paint at once.
 */
export function Enter({
  delay = 0,
  kind = "rise",
  as: Tag = "div",
  className = "",
  children,
}: {
  delay?: number;
  kind?: "rise" | "settle" | "lift";
  as?: ElementType;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag className={`${styles[kind]} ${className}`} style={{ animationDelay: `${delay}s` }}>
      {children}
    </Tag>
  );
}

/**
 * Screenshot or photo that unveils inside a <Sequence>, then zooms slightly
 * when a parent marked `styles.zoomHost` (see `zoomHost` below) is hovered or
 * holds keyboard focus. Fills its positioned parent.
 */
export function Shot({ i = 0, children }: { i?: number; children: ReactNode }) {
  return (
    <div className={styles.shot} style={order(i)}>
      <div className={styles.zoom}>{children}</div>
    </div>
  );
}

/** Class for the element whose hover or focus drives the zoom of the <Shot> inside it. */
export const zoomHost = styles.zoomHost;
