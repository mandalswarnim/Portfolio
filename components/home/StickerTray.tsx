"use client";

import {
  cancelFrame,
  frame,
  inView,
  motion,
  type FrameData,
  type MotionValue,
  useMotionValue,
  useTransform,
} from "framer-motion";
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

/**
 * Die-cut stickers to pick up and throw. React renders them once; after that
 * one small physics loop writes motion values, so nothing re-renders and
 * nothing is measured while a sticker moves. The loop runs only while something
 * is moving on screen, and every step is scaled by elapsed time.
 *
 * Three nested elements keep the jobs apart: `.anchor` is the resting place and
 * stacking order, <Slide> is the entrance, `.sticker` is the dragging.
 */

/* ── Composition ─────────────────────────────────────────── */

/** Centre in % of the board and width in board pixels (see the CSS module); `rotate` in degrees. */
type Spot = {
  lg: [x: number, y: number, w: number];
  sm: [x: number, y: number, w: number];
  rotate: number;
  /** Entrance: side, place in the order, and extra degrees that unwind on arrival. Others come last, from their nearer side. */
  enter?: { from: "left" | "right"; i: number; turn: number };
};

const spots: Record<string, Spot> = {
  guitar: { lg: [16, 49, 345], sm: [27, 28, 190], rotate: -9, enter: { from: "left", i: 2, turn: 5 } },
  brain: { lg: [33.5, 61, 310], sm: [70, 20, 165], rotate: 5, enter: { from: "left", i: 1, turn: 7 } },
  elon: { lg: [53, 46, 265], sm: [27, 66, 150], rotate: -4, enter: { from: "left", i: 0, turn: 6 } },
  einstein: { lg: [70, 61, 225], sm: [58, 49, 125], rotate: 7, enter: { from: "right", i: 1, turn: 8 } },
  starship: { lg: [87, 49, 300], sm: [78, 70, 160], rotate: 6, enter: { from: "right", i: 2, turn: 5 } },
};
/** Places for stickers added later, used in order. */
const spare: Spot[] = [
  { lg: [27, 24, 150], sm: [50, 82, 95], rotate: 8 },
  { lg: [46, 82, 150], sm: [48, 10, 90], rotate: -7 },
  { lg: [64, 20, 145], sm: [14, 46, 90], rotate: 5 },
  { lg: [80, 82, 150], sm: [87, 43, 88], rotate: -9 },
  { lg: [5, 82, 140], sm: [17, 86, 88], rotate: 6 },
];
const extras = stickers.filter((s) => !spots[s.id]);
const spotFor = (s: Sticker) => spots[s.id] ?? spare[extras.indexOf(s) % spare.length];

/** -1 from the left, 1 from the right. */
const sideOf = ({ enter }: Spot, x: number) => ((enter ? enter.from === "left" : x < 50) ? -1 : 1);

/* ── Feel ────────────────────────────────────────────────── */

const LIFT = 1.06;
const PICK_UP = { w: 30, z: 0.55 }; // springs: w = speed (rad/s), z = damping ratio
const PUT_DOWN = { w: 20, z: 0.8 };
const SWING = { w: 15, z: 0.42 };
const NUDGE = { w: 24, z: 1 };
const WALL = { w: 55, z: 0.24 }; // soft edge: gives a little, returns about half the speed
const RETURN = { w: 20, z: 1 }; // let go beyond an edge: slides back in without a kick
const MAX_SWING = 6; // degrees
const SWING_PER_SPEED = 0.006; // degrees per px/s
const MAX_THROW = 2800; // px/s
const DRAG = 2.3; // share of speed lost per second, continuously
const GRIP = 90; // px/s² of constant friction, so a glide ends instead of creeping
const GIVE = 32; // px a held sticker can be pulled past an edge
const STEP = 0.004; // s, longest physics step
const MAX_FRAME = 0.064; // s, after a stall carry on from here instead of jumping ahead
const RAD = Math.PI / 180;

type Vec = { x: number; y: number };
type Spring = { w: number; z: number };
type Extents = { l: number; r: number; t: number; b: number };
const clamp = (v: number, min: number, max: number) => (min > max ? (min + max) / 2 : Math.min(max, Math.max(min, v)));
const pull = (offset: number, speed: number, s: Spring) => -s.w * s.w * offset - 2 * s.z * s.w * speed;

/** How far past an edge the sticker shows when the pointer is `over` px past it, and back again. */
const give = (over: number) => Math.sign(over) * GIVE * (1 - Math.exp(-Math.abs(over) / GIVE));
const ungive = (over: number) => -Math.sign(over) * GIVE * Math.log(1 - Math.min(Math.abs(over) / GIVE, 0.95));

class Body {
  mode: "rest" | "held" | "glide" | "nudge" = "rest";
  touched = false;
  /** Tray px: resting centre from CSS, and the centre now. */
  home: Vec = { x: 0, y: 0 };
  at: Vec = { x: 0, y: 0 };
  v: Vec = { x: 0, y: 0 };
  goal: Vec = { x: 0, y: 0 };
  size = { w: 0, h: 0 };
  /** Visible shape relative to the centre at the resting angle; the corners until the image has loaded. */
  outline: Vec[] = [
    { x: -0.5, y: -0.5 },
    { x: 0.5, y: -0.5 },
    { x: -0.5, y: 0.5 },
    { x: 0.5, y: 0.5 },
  ];
  min: Vec = { x: 0, y: 0 };
  max: Vec = { x: 0, y: 0 };
  /** Limits while held: the tray edges, or further out if it was caught there on its way in. */
  holdMin: Vec = { x: 0, y: 0 };
  holdMax: Vec = { x: 0, y: 0 };
  returning = { x: false, y: false };
  swing = 0;
  swingV = 0;
  scale = 1;
  scaleV = 0;
  pointer = -1;
  /** Pointer now and at the last frame, and the grabbed point relative to the centre, unswung and unscaled. */
  p: Vec = { x: 0, y: 0 };
  lastP: Vec = { x: 0, y: 0 };
  origin: Vec = { x: 0, y: 0 };
  grip: Vec = { x: 0, y: 0 };
  speed = 0;
  trail: { t: number; x: number; y: number }[] = [];

  constructor(
    readonly anchor: HTMLElement,
    readonly el: HTMLElement,
    readonly angle: number,
    readonly out: Record<"x" | "y" | "rotate" | "scale" | "lift", MotionValue<number>>,
  ) {}

  /** Caught during its entrance: take over exactly where <Slide> has it; the swing spring unwinds the turn. */
  takeOver() {
    this.holdMin = { ...this.min };
    this.holdMax = { ...this.max };
    const slide = this.el.parentElement!;
    const { translate, rotate } = getComputedStyle(slide);
    if (translate === "none" && rotate === "none") return false;
    const [dx = 0, dy = 0] = translate.split(" ").map((v) => parseFloat(v) || 0);
    const turn = parseFloat(rotate) || 0;
    // <Slide> turns around the CSS resting place, which edge limits can leave a little off centre.
    const [c, s] = [Math.cos(turn * RAD), Math.sin(turn * RAD)];
    const [x, y] = [this.at.x - this.home.x, this.at.y - this.home.y];
    this.at = { x: this.home.x + dx + x * c - y * s, y: this.home.y + dy + x * s + y * c };
    this.swing += turn;
    slide.style.transitionProperty = "opacity"; // any fade carries on
    slide.style.translate = slide.style.rotate = "none";
    this.allow(this.at);
    return true;
  }

  /** Widens the limits for this hold, so a sticker caught beyond an edge isn't pushed off the pointer. */
  allow({ x, y }: Vec) {
    this.holdMin = { x: Math.min(this.holdMin.x, x), y: Math.min(this.holdMin.y, y) };
    this.holdMax = { x: Math.max(this.holdMax.x, x), y: Math.max(this.holdMax.y, y) };
  }

  /** Tray px the shape covers on each side of its centre. */
  extents(): Extents {
    const [c, s] = [Math.cos(this.angle * RAD), Math.sin(this.angle * RAD)];
    const e: Extents = { l: 0, r: 0, t: 0, b: 0 };
    for (const o of this.outline) {
      const [x, y] = [o.x * this.size.w, o.y * this.size.h];
      const [px, py] = [x * c - y * s, x * s + y * c];
      e.l = Math.max(e.l, -px);
      e.r = Math.max(e.r, px);
      e.t = Math.max(e.t, -py);
      e.b = Math.max(e.b, py);
    }
    return e;
  }

  render() {
    this.out.x.set(this.at.x - this.home.x);
    this.out.y.set(this.at.y - this.home.y);
    this.out.rotate.set(this.angle + this.swing);
    this.out.scale.set(this.scale);
  }
}

class Tray {
  bodies = new Set<Body>();
  moving = new Set<Body>();
  size = { w: 0, h: 0 };
  top = 0;
  reduced = true;
  running = false;
  first = true;
  last = 0;

  setReduced(reduced: boolean) {
    this.reduced = reduced;
  }

  /* ── Measuring: on mount, resize and image load only ── */

  measure(el: HTMLElement) {
    this.size = { w: el.clientWidth, h: el.clientHeight };
    const read = [...this.bodies].map((b) => {
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight, offsetParent } = b.anchor;
      return { b, offsetLeft, offsetTop, offsetWidth, offsetHeight, inset: (offsetParent as HTMLElement).offsetLeft };
    });
    for (const { b, ...r } of read) {
      // Keep a moved sticker at the same relative place; untouched ones follow the CSS layout.
      const fx = b.touched ? (b.at.x - b.min.x) / (b.max.x - b.min.x || 1) : 0;
      const fy = b.touched ? (b.at.y - b.min.y) / (b.max.y - b.min.y || 1) : 0;
      b.size = { w: r.offsetWidth, h: r.offsetHeight };
      b.home = { x: r.inset + r.offsetLeft + b.size.w / 2, y: r.offsetTop + b.size.h / 2 };
      this.bound(b);
      b.at = b.touched
        ? { x: b.min.x + fx * (b.max.x - b.min.x), y: b.min.y + fy * (b.max.y - b.min.y) }
        : { ...b.home };
      this.settle(b);
    }
  }

  bound(b: Body) {
    const e = b.extents();
    b.min = { x: e.l, y: e.t };
    b.max = { x: this.size.w - e.r, y: this.size.h - e.b };
  }

  shape(b: Body, outline: Vec[]) {
    b.outline = outline;
    if (!b.size.w) return;
    this.bound(b);
    if (b.mode === "rest") this.settle(b);
  }

  /* ── Input ── */

  grab(b: Body, tray: HTMLElement, e: PointerEvent) {
    if (b.mode === "held" || !b.size.w) return false;
    const box = tray.getBoundingClientRect();
    const scroll = { x: window.scrollX, y: window.scrollY };
    const arriving = b.takeOver();
    this.lift(b);
    b.mode = "held";
    b.pointer = e.pointerId;
    b.v = { x: 0, y: 0 };
    b.speed = 0;
    // Page coordinates, so scrolling mid-drag keeps the sticker under the pointer.
    b.origin = { x: box.left + scroll.x, y: box.top + scroll.y };
    b.p = { x: e.clientX + scroll.x - b.origin.x, y: e.clientY + scroll.y - b.origin.y };
    b.lastP = { ...b.p };
    b.trail = [{ t: e.timeStamp, ...b.p }];
    const from = this.each(
      b,
      (at, min, max) => (at < min ? min + ungive(at - min) : at > max ? max + ungive(at - max) : at),
      b.holdMin,
      b.holdMax,
    );
    const [c, s] = [Math.cos(b.swing * RAD), Math.sin(b.swing * RAD)];
    const d = { x: b.p.x - from.x, y: b.p.y - from.y };
    b.grip = { x: (d.x * c + d.y * s) / b.scale, y: (d.y * c - d.x * s) / b.scale };
    // Straightening up around the pointer moves the centre a little further.
    if (arriving) b.allow({ x: b.p.x - b.grip.x * LIFT, y: b.p.y - b.grip.y * LIFT });
    b.el.toggleAttribute("data-held", true);
    this.wake(b);
    return true;
  }

  drag(b: Body, x: number, y: number, t: number) {
    b.p = { x: x - b.origin.x, y: y - b.origin.y };
    b.trail.push({ t, ...b.p });
    while (b.trail.length > 2 && t - b.trail[0].t > 90) b.trail.shift();
    this.wake(b);
  }

  drop(b: Body, t: number, thrown: boolean) {
    if (b.mode !== "held") return;
    // Place it under the final pointer position before letting go.
    this.carry(b);
    b.mode = "glide";
    b.pointer = -1;
    b.el.removeAttribute("data-held");
    const [a, z] = [b.trail[0], b.trail[b.trail.length - 1]];
    const dt = (z.t - a.t) / 1000;
    b.v = { x: 0, y: 0 };
    // No throw if the pointer had already come to a stop.
    if (thrown && !this.reduced && t - z.t < 60 && dt > 0.004) {
      const v = { x: (z.x - a.x) / dt, y: (z.y - a.y) / dt };
      const k = Math.min(1, MAX_THROW / (Math.hypot(v.x, v.y) || 1));
      b.v = { x: v.x * k, y: v.y * k };
    }
    b.returning = {
      x: b.at.x < b.min.x || b.at.x > b.max.x,
      y: b.at.y < b.min.y || b.at.y > b.max.y,
    };
    this.wake(b);
  }

  nudge(b: Body, dx: number, dy: number) {
    if (b.mode === "held" || !b.size.w) return;
    const from = b.mode === "nudge" ? b.goal : b.at;
    this.lift(b);
    b.goal = { x: clamp(from.x + dx, b.min.x, b.max.x), y: clamp(from.y + dy, b.min.y, b.max.y) };
    b.mode = "nudge";
    if (this.reduced) {
      b.at = { ...b.goal };
      b.v = { x: 0, y: 0 };
    }
    this.wake(b);
  }

  /** The last sticker touched stays on top. */
  lift(b: Body) {
    b.touched = true;
    if (Number(b.anchor.style.zIndex) !== this.top || !this.top) b.anchor.style.zIndex = String(++this.top);
  }

  /* ── The loop ── */

  wake(b: Body) {
    b.el.toggleAttribute("data-live", true);
    this.moving.add(b);
    if (this.running) return;
    this.running = this.first = true;
    frame.update(this.tick, true);
  }

  stop() {
    cancelFrame(this.tick);
    this.running = false;
  }

  /** Off screen: finish every movement at once. */
  freeze() {
    for (const b of this.bodies) if (b.mode !== "rest") this.settle(b);
  }

  settle(b: Body) {
    b.mode = "rest";
    b.pointer = -1;
    b.at = this.each(b, (at, min, max) => clamp(at, min, max));
    b.v = { x: 0, y: 0 };
    b.swing = b.swingV = b.scaleV = 0;
    b.scale = 1;
    b.render();
    b.out.lift.set(0);
    b.el.removeAttribute("data-held");
    b.el.removeAttribute("data-live");
    this.moving.delete(b);
    if (!this.moving.size) this.stop();
  }

  tick = ({ timestamp, delta }: FrameData) => {
    const dt = Math.min(this.first ? delta / 1000 : (timestamp - this.last) / 1000, MAX_FRAME);
    this.first = false;
    this.last = timestamp;
    if (dt > 0) for (const b of this.moving) this.advance(b, dt);
    if (!this.moving.size) this.stop();
  };

  advance(b: Body, dt: number) {
    const held = b.mode === "held";
    const n = Math.ceil(dt / STEP);
    const h = dt / n;

    // Sideways speed drives the swing: smoothed for the pointer, which arrives in uneven steps.
    if (held) {
      b.speed += ((b.p.x - b.lastP.x) / dt - b.speed) * (1 - Math.exp(-dt / 0.05));
      b.lastP = { ...b.p };
    } else {
      b.speed = b.mode === "glide" ? b.v.x : 0;
    }

    if (this.reduced) {
      b.swing = b.swingV = b.scaleV = 0;
      b.scale = 1;
    }
    for (let i = 0; i < n; i++) {
      if (!this.reduced) {
        const lean = clamp(b.speed * SWING_PER_SPEED, -MAX_SWING, MAX_SWING);
        b.swingV += pull(b.swing - lean, b.swingV, SWING) * h;
        b.swing += b.swingV * h;
        b.scaleV += pull(b.scale - (held ? LIFT : 1), b.scaleV, held ? PICK_UP : PUT_DOWN) * h;
        b.scale += b.scaleV * h;
      }
      if (b.mode === "glide") this.glide(b, h);
      if (b.mode === "nudge") {
        for (const a of ["x", "y"] as const) {
          b.v[a] += pull(b.at[a] - b.goal[a], b.v[a], NUDGE) * h;
          b.at[a] += b.v[a] * h;
        }
      }
    }
    if (held) this.carry(b);

    const calm = Math.abs(b.swingV) < 0.3 && Math.abs(b.scaleV) < 0.004;
    if (held) {
      b.render();
      b.out.lift.set(this.reduced ? 1 : clamp((b.scale - 1) / (LIFT - 1), 0, 1));
      // Held still: sleep until the pointer moves again.
      if (calm && Math.abs(b.speed) < 1 && (this.reduced || Math.abs(b.scale - LIFT) < 0.0005)) this.moving.delete(b);
      return;
    }
    const left = b.mode === "nudge" ? Math.hypot(b.at.x - b.goal.x, b.at.y - b.goal.y) : this.outside(b);
    const still = Math.hypot(b.v.x, b.v.y) < 4 && left < 0.3;
    if (still && calm && Math.abs(b.swing) < 0.05 && Math.abs(b.scale - 1) < 0.0005) return this.settle(b);
    b.render();
    b.out.lift.set(clamp((b.scale - 1) / (LIFT - 1), 0, 1));
  }

  /** Centre that keeps the grabbed point under the pointer at the current swing and scale. */
  carry(b: Body) {
    const [c, s] = [Math.cos(b.swing * RAD) * b.scale, Math.sin(b.swing * RAD) * b.scale];
    b.at = {
      x: b.p.x - (b.grip.x * c - b.grip.y * s),
      y: b.p.y - (b.grip.x * s + b.grip.y * c),
    };
    const limit = (at: number, min: number, max: number) => {
      if (this.reduced) return clamp(at, min, max);
      return at < min ? min + give(at - min) : at > max ? max + give(at - max) : at;
    };
    b.at = this.each(b, limit, b.holdMin, b.holdMax);
  }

  glide(b: Body, h: number) {
    const speed = Math.hypot(b.v.x, b.v.y);
    const slowed = Math.max(0, speed * Math.exp(-DRAG * h) - GRIP * h);
    const k = speed ? slowed / speed : 0;
    for (const a of ["x", "y"] as const) {
      const over = b.at[a] - clamp(b.at[a], b.min[a], b.max[a]);
      b.v[a] *= k;
      if (over) b.v[a] += pull(over, b.v[a], b.returning[a] ? RETURN : WALL) * h;
      else b.returning[a] = false;
      b.at[a] += b.v[a] * h;
    }
  }

  outside(b: Body) {
    const c = this.each(b, (at, min, max) => clamp(at, min, max));
    return Math.max(Math.abs(b.at.x - c.x), Math.abs(b.at.y - c.y));
  }

  each(b: Body, f: (at: number, min: number, max: number) => number, min = b.min, max = b.max): Vec {
    return { x: f(b.at.x, min.x, max.x), y: f(b.at.y, min.y, max.y) };
  }
}

/* ── Shape and shadow, worked out once per image load ────── */

type Row = { left: number; width: number; top: number; height: number };
const ROWS = 28;

/** One strip per row of the image, spanning its visible pixels, in % of the sticker. */
function readShape(img: HTMLImageElement, ratio: number): Row[] {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(8, Math.round(64 * Math.min(1, ratio)));
  canvas.height = ROWS * 2;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const { data, width } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const rows: Row[] = [];
  for (let r = 0; r < ROWS; r++) {
    let [from, to] = [width, -1];
    for (let i = r * 2 * width; i < (r + 1) * 2 * width; i++) {
      if (data[i * 4 + 3] < 100) continue;
      from = Math.min(from, i % width);
      to = Math.max(to, i % width);
    }
    if (to < 0) continue;
    rows.push({
      left: (from / width) * 100,
      width: ((to + 1 - from) / width) * 100,
      top: (r / ROWS) * 100,
      height: 100 / ROWS + 0.2,
    });
  }
  return rows;
}

/** Shadows are blurry, so a small bitmap is enough. All lengths are shares of the sticker's width. */
const SHADOW_PX = 200;
const SHADOW_PAD = 0.2;
const SHADOWS = {
  rest: { blur: 0.025, drop: 0.012, color: "rgb(30 30 30 / 0.34)" },
  lift: { blur: 0.085, drop: 0.06, color: "rgb(30 30 30 / 0.38)" },
};

/** Draws only the image's shadow, falling straight down the screen whatever the sticker's angle. */
function drawShadow(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  kind: keyof typeof SHADOWS,
  ratio: number,
  angle: number,
) {
  const { blur, drop, color } = SHADOWS[kind];
  const pad = SHADOW_PAD * SHADOW_PX;
  const [w, h] = [SHADOW_PX, SHADOW_PX / ratio];
  canvas.width = Math.round(w + pad * 2);
  canvas.height = Math.round(h + pad * 2);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const away = canvas.width * 2; // the image itself is drawn out of sight
  ctx.shadowColor = color;
  ctx.shadowBlur = blur * SHADOW_PX * 2;
  ctx.shadowOffsetX = away + Math.sin(angle * RAD) * drop * SHADOW_PX;
  ctx.shadowOffsetY = Math.cos(angle * RAD) * drop * SHADOW_PX;
  ctx.drawImage(img, pad - away, pad, w, h);
}

/* ── Components ──────────────────────────────────────────── */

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
