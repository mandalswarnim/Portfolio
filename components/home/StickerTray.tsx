"use client";

import { inView, motion, useMotionValue, useTransform } from "framer-motion";
import Image from "next/image";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type SyntheticEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import Sequence from "@/components/animate-ui/editorial/Sequence";
import { Slide } from "@/components/animate-ui/editorial/Step";
import { useReducedMotion } from "@/components/animations/motion";
import { type Sticker, stickers } from "@/lib/stickers";
import styles from "./StickerTray.module.css";
import { sideOf, spotFor } from "./stickers/layout";
import { Body, Tray } from "./stickers/physics";
import { type Row, SHADOW_PAD, drawShadow, readShape } from "./stickers/shape";

/**
 * Die-cut stickers to pick up and throw. React renders them once; after that
 * one small physics loop writes motion values, so nothing re-renders and
 * nothing is measured while a sticker moves. The loop runs only while something
 * is moving on screen, and every step is scaled by elapsed time.
 *
 * Three nested elements keep the jobs apart: `.anchor` is the resting place and
 * stacking order, <Slide> is the entrance, `.sticker` is the dragging.
 *
 * In stickers/: layout.ts places them, physics.ts moves them, shape.ts reads
 * their outline and draws their shadows.
 */

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

function StickerItem({ sticker, tray, hintId }: { sticker: Sticker; tray: Tray; hintId: string }) {
  const spot = spotFor(sticker);
  const { lg, sm, rotate: angle, enter = { i: 2, turn: 6 } } = spot;
  const ratio = sticker.width / sticker.height;
  const imageId = useId();
  const anchor = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLDivElement>(null);
  const body = useRef<Body>(null);
  const restShadow = useRef<HTMLCanvasElement>(null);
  const liftShadow = useRef<HTMLCanvasElement>(null);
  const [rows, setRows] = useState<Row[]>([]);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useMotionValue(angle);
  const scale = useMotionValue(1);
  const lift = useMotionValue(0);
  const settled = useTransform(lift, (v) => 1 - v);

  useEffect(() => {
    const b = new Body(anchor.current!, el.current!, angle, { x, y, rotate, scale, lift });
    body.current = b;
    tray.bodies.add(b);
    return () => {
      tray.settle(b);
      tray.bodies.delete(b);
    };
  }, [tray, angle, x, y, rotate, scale, lift]);

  // Rows arrive with the image, once; the physics needs the same outline for the tray edges.
  useEffect(() => {
    if (!rows.length) return;
    tray.shape(
      body.current!,
      rows.flatMap((r) => {
        const [l, t] = [r.left / 100 - 0.5, r.top / 100 - 0.5];
        const [right, bottom] = [l + r.width / 100, t + r.height / 100];
        return [
          { x: l, y: t },
          { x: right, y: t },
          { x: l, y: bottom },
          { x: right, y: bottom },
        ];
      }),
    );
  }, [tray, rows]);

  const onLoad = (e: SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    drawShadow(restShadow.current!, img, "rest", ratio, angle);
    drawShadow(liftShadow.current!, img, "lift", ratio, angle);
    setRows((prev) => (prev.length ? prev : readShape(img, ratio)));
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || e.ctrlKey) return;
    const area = el.current!.closest<HTMLElement>("[data-tray]")!;
    if (tray.grab(body.current!, area, e)) el.current!.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent) => {
    const b = body.current!;
    if (b.pointer === e.pointerId) tray.drag(b, e.pageX, e.pageY, e.timeStamp);
  };
  const onPointerEnd = (e: PointerEvent) => {
    const b = body.current!;
    if (b.pointer === e.pointerId) tray.drop(b, e.timeStamp, e.type === "pointerup");
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const arrow = ARROWS[e.key];
    if (!arrow || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const step = e.shiftKey ? 64 : 16;
    tray.nudge(body.current!, arrow[0] * step, arrow[1] * step);
  };

  const shadowBox: CSSProperties = {
    left: `${-SHADOW_PAD * 100}%`,
    top: `${-SHADOW_PAD * ratio * 100}%`,
    width: `${(1 + SHADOW_PAD * 2) * 100}%`,
    height: `${(1 + SHADOW_PAD * ratio * 2) * 100}%`,
  };

  return (
    <div
      ref={anchor}
      className={styles.anchor}
      style={
        {
          "--ratio": ratio,
          "--from-sm": sideOf(spot, sm[0]),
          "--from-lg": sideOf(spot, lg[0]),
          "--x-sm": `${sm[0]}%`,
          "--y-sm": `${sm[1]}%`,
          "--w-sm": sm[2],
          "--x-lg": `${lg[0]}%`,
          "--y-lg": `${lg[1]}%`,
          "--w-lg": lg[2],
        } as CSSProperties
      }
    >
      <Slide
        i={enter.i}
        x="calc(var(--from) * var(--reach))"
        turn={`calc(var(--from) * ${enter.turn}deg)`}
        className={styles.reveal}
      >
        <motion.div
          ref={el}
          className={styles.sticker}
          style={{ x, y, rotate, scale }}
          tabIndex={0}
          role="application"
          aria-roledescription="sticker"
          aria-labelledby={`${imageId} ${hintId}`}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onLostPointerCapture={onPointerEnd}
          // No text selection, and no focus from a click: a focused chapter never fades out (globals.css).
          onMouseDown={(e) => e.preventDefault()}
        >
          <motion.canvas
            ref={restShadow}
            aria-hidden
            className={styles.shadow}
            style={{ ...shadowBox, opacity: settled }}
          />
          <motion.canvas
            ref={liftShadow}
            aria-hidden
            className={styles.shadow}
            style={{ ...shadowBox, opacity: lift }}
          />
          <Image
            id={imageId}
            src={sticker.src}
            alt={sticker.alt}
            width={sticker.width}
            height={sticker.height}
            sizes={`(min-width: 768px) ${lg[2]}px, ${Math.round(sm[2] * 1.2)}px`}
            draggable={false}
            onLoad={onLoad}
            className={styles.image}
          />
          {rows.map((r) => (
            <span
              key={r.top}
              aria-hidden
              className={styles.hit}
              style={{ left: `${r.left}%`, width: `${r.width}%`, top: `${r.top}%`, height: `${r.height}%` }}
            />
          ))}
        </motion.div>
      </Slide>
    </div>
  );
}

export default function StickerTray() {
  const area = useRef<HTMLDivElement>(null);
  const [tray] = useState(() => new Tray());
  const reduced = useReducedMotion();
  const hintId = useId();

  useEffect(() => {
    tray.freeze();
    tray.setReduced(reduced);
  }, [tray, reduced]);

  useEffect(() => {
    const el = area.current!;
    const ro = new ResizeObserver(() => tray.measure(el));
    ro.observe(el);
    const unwatch = inView(el, () => () => tray.freeze());
    return () => {
      ro.disconnect();
      unwatch();
      tray.stop();
    };
  }, [tray]);

  if (!stickers.length) return null;
  return (
    <div ref={area} data-tray className={styles.tray}>
      <Sequence className={styles.stage} amount={0.25}>
        {stickers.map((s) => (
          <StickerItem key={s.id} sticker={s} tray={tray} hintId={hintId} />
        ))}
        <p aria-hidden className={`${styles.hint} font-mono text-[10px] uppercase tracking-[0.25em] text-charcoal/70`}>
          drag me
        </p>
        <span id={hintId} hidden>
          Draggable sticker. Use the arrow keys to move it.
        </span>
      </Sequence>
    </div>
  );
}
