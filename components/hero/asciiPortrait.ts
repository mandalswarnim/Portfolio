import { createAsciiRenderer } from "./asciiRenderer";

/**
 * Runs the live hero portrait, without React: the intro, the clip, the decode
 * lens and the draw loop, which stops while the card is off screen, hidden or in
 * a background tab. Drawing the glyphs is asciiRenderer.ts's job.
 */

// public/hero/: portrait.mp4 (4:5), portrait-start.jpg (its first frame,
// the poster) and portrait.jpg (its last frame, the reduced-motion still).
export const SRC = "/hero/portrait";
const PLAY_DELAY = 700; // ms, so the turn lands as the ASCII settles
const FRAME = 1000 / 60; // ms between ASCII redraws while something is moving
const SETTLED = 2.5; // s after the intro starts, when every cell has resolved
const NOISE_FRAME = 1000 / 30; // ms the random glyphs hold, so they shimmer rather than buzz

type Options = {
  /** Also the pointer area; gets the lens as --lx, --ly and --lr. */
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  video: HTMLVideoElement;
  /** Border light and scan bar, each animated once per intro. */
  ring: HTMLElement;
  scan: HTMLElement;
  /** False while the card is hidden behind another; call `start` or `stop` when it changes. */
  isActive: () => boolean;
};

export function startAsciiPortrait({ stage, canvas, video, ring, scan, isActive }: Options) {
  const ascii = createAsciiRenderer(canvas);
  const still = new window.Image();
  still.src = `${SRC}-start.jpg`;

  const canHover = window.matchMedia("(hover: hover)").matches;
  let W = 0,
    H = 0;
  let dirty = true; // the canvas needs a redraw even if nothing is moving

  let blocked = false; // autoplay refused
  // Lens state, eased toward the pointer target every frame.
  const lens = { x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0 };

  const resize = () => {
    // Layout size: the card may be mid-entrance, slightly scaled down.
    W = stage.offsetWidth;
    H = stage.offsetHeight;
    ascii.resize(W, H);
    dirty = true;
    if (!lens.x) {
      lens.x = lens.tx = W / 2;
      lens.y = lens.ty = H * 0.4;
    }
  };

  const draw = (t: number) => {
    const src = video.readyState >= 2 && !blocked ? video : still.complete && still.naturalWidth ? still : null;
    ascii.draw(src, t);
  };

  // Touch screens: once the turn finishes, the lens opens from the face to
  // show the real footage, holds, then closes back to ASCII.
  let revealAt = -1;
  let pointer: { x: number; y: number } | null = null; // viewport coordinates
  const updateLens = (t: number, dt: number) => {
    if (pointer) {
      // Measured every frame, so the lens stays under the cursor while the card drifts.
      const rect = stage.getBoundingClientRect();
      lens.tx = (pointer.x - rect.left) * (W / rect.width);
      lens.ty = (pointer.y - rect.top) * (H / rect.height);
    }
    if (!canHover) {
      const phase = revealAt < 0 ? -1 : t - revealAt;
      lens.tx = W * 0.5;
      lens.ty = H * 0.38;
      lens.tr = phase >= 0 && phase < 2.2 ? Math.max(W, H) * 0.8 : 0;
    }
    // Scaled by elapsed time, so the lens moves at the same speed on 60Hz and 120Hz screens.
    const ease = (perFrame: number) => 1 - Math.pow(1 - perFrame, dt / FRAME);
    lens.x += (lens.tx - lens.x) * ease(0.16);
    lens.y += (lens.ty - lens.y) * ease(0.16);
    lens.r += (lens.tr - lens.r) * ease(canHover ? 0.12 : 0.06);
    stage.style.setProperty("--lx", `${lens.x.toFixed(1)}px`);
    stage.style.setProperty("--ly", `${lens.y.toFixed(1)}px`);
    stage.style.setProperty("--lr", `${Math.max(0, lens.r).toFixed(1)}px`);
  };

  const onMove = (e: PointerEvent) => {
    pointer = { x: e.clientX, y: e.clientY };
    lens.tr = Math.min(W, H) * 0.24;
  };
  const onLeave = () => {
    pointer = null;
    lens.tr = 0;
  };
  if (canHover) {
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
  }

  let raf = 0;
  let visible = true;
  let lastFrame = 0; // every display frame
  let lastDraw = 0; // ASCII redraws
  let lastNoise = 0;
  let t0 = -1; // set when the intro starts; the card stays dark until then
  const clock = () => (t0 < 0 ? -1 : (performance.now() - t0) / 1000);
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const t = t0 < 0 ? -1 : (now - t0) / 1000;
    updateLens(t, Math.min(100, now - lastFrame));
    lastFrame = now;
    // The 1ms slack absorbs timer jitter, and stepping by FRAME (not to `now`) averages
    // 60fps on screens whose refresh rate is not a multiple of 60.
    const since = now - lastDraw;
    if (since < FRAME - 1) return;
    lastDraw = since > FRAME * 2 ? now : lastDraw + FRAME;
    if (now - lastNoise >= NOISE_FRAME - 1) {
      lastNoise = now;
      ascii.updateNoise();
      dirty = true;
    }
    ascii.updateGlitch(t);
    // Once settled only the noise changes, so frames that would be identical are skipped.
    if (!dirty && video.paused && t > SETTLED) return;
    dirty = false;
    draw(t);
  };

  // When autoplay is blocked (e.g. iOS Low Power Mode), show the last
  // frame, facing the camera, rather than the opening look-away.
  const showEndFrame = () => {
    still.src = `${SRC}.jpg`;
    video.poster = `${SRC}.jpg`;
    if (video.duration) video.currentTime = video.duration;
    revealAt = clock() + 1.5; // after the scramble settles
  };
  const onEnded = () => {
    revealAt = clock();
  };
  video.addEventListener("ended", onEnded);

  // The intro (scramble-in, then the clip played once and held on its last
  // frame) starts the first time the card is mostly on screen, so on phones,
  // where the card sits below the fold, it happens in view. Pausing
  // off-screen resumes from the same point.
  let playTimer: ReturnType<typeof setTimeout> | undefined;
  let mostlyVisible = false;
  let clipDue = false; // the clip's turn came while the card was hidden
  const playClip = () => {
    clipDue = !visible || !isActive() || document.hidden;
    if (clipDue) return;
    video.muted = true; // iOS only autoplays when the property is set
    video.currentTime = 0;
    video.play().catch((e: DOMException) => {
      if (e.name === "AbortError") {
        clipDue = video.paused; // stopped before it began, not refused: try again on return
        return;
      }
      blocked = true;
      showEndFrame();
    });
  };
  const intro = () => {
    t0 = performance.now();
    revealAt = -1;
    ascii.resetGlitch();
    clearTimeout(playTimer);
    playTimer = setTimeout(playClip, PLAY_DELAY);
    const once = { duration: 2400, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
    ring.animate({ rotate: ["0deg", "360deg"] }, once);
    scan.animate({ translate: ["0 -120%", "0 920%"] }, { ...once, easing: "ease-in-out" });
  };
  // Touch screens: tap the card to replay the whole sequence.
  const onTap = () => {
    if (canHover || t0 < 0 || blocked) return;
    if (!video.paused && !video.ended) return;
    intro();
  };
  stage.addEventListener("click", onTap);

  const start = () => {
    if (raf || !visible || !isActive() || document.hidden) return;
    if (t0 < 0 && mostlyVisible) intro();
    if (clipDue) playClip();
    else if (!video.ended && video.currentTime > 0) video.play().catch(() => {});
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    video.pause();
  };

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      mostlyVisible = entry.intersectionRatio >= 0.5;
      // Start fetching the clip once this copy is actually on screen, so its first
      // frame is ready for the intro's scramble.
      if (visible && video.preload !== "auto") video.preload = "auto";
      if (visible) start();
      else stop();
      if (t0 < 0 && isActive() && mostlyVisible) intro();
    },
    { threshold: [0, 0.5] },
  );
  io.observe(stage);
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  const onVisibility = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVisibility);

  resize();
  start();

  const destroy = () => {
    clearTimeout(playTimer);
    stop();
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    stage.removeEventListener("pointermove", onMove);
    stage.removeEventListener("pointerleave", onLeave);
    stage.removeEventListener("click", onTap);
    video.removeEventListener("ended", onEnded);
  };

  return { start, stop, destroy };
}
