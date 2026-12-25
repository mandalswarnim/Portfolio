/**
 * Draws a video frame or image as coloured ASCII on a canvas. It holds only what
 * the glyphs need (grid, settling order, noise, glitch); asciiPortrait.ts
 * decides when to draw and what.
 */

const RAMP = " .,:;-=+*cxoO0#%@"; // dark → bright
const NOISE = "01<>/\\|{}[]#$%&*+=?";

export function createAsciiRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const sample = document.createElement("canvas");
  const sctx = sample.getContext("2d", { willReadFrequently: true })!;

  let W = 0,
    H = 0,
    cols = 0,
    rows = 0,
    cellW = 0,
    cellH = 0;
  let reveal = new Float32Array(0);
  let rowShift = new Int8Array(0);
  let scramble = new Uint8Array(0); // per cell: NOISE index + 1 while settling, 0 = blank
  let flicker = new Uint8Array(0); // per cell: NOISE index + 1 on a stray glyph, 0 = none

  /** Also re-rolls the settling order. W and H in CSS px. */
  const resize = (width: number, height: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = width;
    H = height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.max(44, Math.min(84, Math.round(W / 6.5)));
    cellW = W / cols;
    cellH = cellW * 1.55;
    rows = H > 0 ? Math.ceil(H / cellH) : 0;
    sample.width = cols;
    sample.height = rows;
    ctx.font = `600 ${cellH * 0.92}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textBaseline = "top";
    // Cells resolve from the centre outward with some randomness.
    reveal = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const d = Math.hypot(i / cols - 0.5, (j / rows - 0.4) * 1.2);
        reveal[j * cols + i] = 0.2 + d * 1.6 + Math.random() * 0.7;
      }
    }
    rowShift = new Int8Array(rows);
    scramble = new Uint8Array(cols * rows);
    flicker = new Uint8Array(cols * rows);
  };

  const randomGlyph = () => 1 + ((Math.random() * NOISE.length) | 0);
  const updateNoise = () => {
    for (let k = 0; k < scramble.length; k++) {
      scramble[k] = Math.random() < 0.6 ? randomGlyph() : 0;
      flicker[k] = Math.random() < 0.004 ? randomGlyph() : 0;
    }
  };

  /** `t` is seconds since the intro started, -1 before it. */
  const draw = (src: HTMLVideoElement | HTMLImageElement | null, t: number) => {
    ctx.clearRect(0, 0, W, H);
    if (!src || !rows) return; // hidden (display: none) copies have no size

    // object-fit: cover crop from the source into the cols×rows grid.
    const sw = src instanceof HTMLVideoElement ? src.videoWidth : src.naturalWidth;
    const sh = src instanceof HTMLVideoElement ? src.videoHeight : src.naturalHeight;
    const scale = Math.max(W / sw, H / sh);
    const cw = W / scale,
      ch = H / scale;
    sctx.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, cols, rows);
    const px = sctx.getImageData(0, 0, cols, rows).data;

    for (let j = 0; j < rows; j++) {
      const dx = rowShift[j] * cellW;
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i;
        const at = reveal[k];
        const x = i * cellW + dx;
        const yy = j * cellH;

        if (t < at) {
          // Still scrambling: dim random glyphs just before the cell settles.
          if (t > at - 0.45 && scramble[k]) {
            ctx.fillStyle = "rgba(90,160,255,0.55)";
            ctx.fillText(NOISE[scramble[k] - 1], x, yy);
          }
          continue;
        }

        const r = px[k * 4],
          g = px[k * 4 + 1],
          b = px[k * 4 + 2];
        // Gamma lift so the shadowed side of the face still reads as glyphs.
        const raw = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lum = Math.min(1, Math.pow(Math.max(0, raw - 0.015) * 1.6, 0.55));
        if (lum < 0.1) continue;

        const glyph = flicker[k]
          ? NOISE[flicker[k] - 1]
          : RAMP[Math.min(RAMP.length - 1, (lum * (RAMP.length - 1) + 0.5) | 0)];
        // Keep the source hue at glyph brightness, cooling toward electric
        // blue in the shadows.
        const peak = Math.max(r, g, b, 1);
        const v = 90 + lum * 165;
        const cool = 1 - lum;
        ctx.fillStyle = rowShift[j]
          ? `rgb(${120 + lum * 135},70,${200 + lum * 55})`
          : `rgb(${((r / peak) * v * (1 - cool * 0.6)) | 0},${((g / peak) * v * (1 - cool * 0.25) + cool * 40) | 0},${Math.min(255, (b / peak) * v + cool * 150) | 0})`;
        ctx.fillText(glyph, x, yy);
      }
    }
  };

  // Occasional glitch: shift a few bands of rows sideways for a beat.
  let nextGlitch = 2.5;
  let glitchEnd = 0;
  const updateGlitch = (t: number) => {
    if (t > nextGlitch && !glitchEnd) {
      glitchEnd = t + 0.12 + Math.random() * 0.1;
      const bands = 1 + ((Math.random() * 3) | 0);
      for (let n = 0; n < bands; n++) {
        const start = (Math.random() * rows) | 0;
        const len = 1 + ((Math.random() * 3) | 0);
        const shift = (Math.random() < 0.5 ? -1 : 1) * (1 + ((Math.random() * 3) | 0));
        for (let j = start; j < Math.min(rows, start + len); j++) rowShift[j] = shift;
      }
    } else if (glitchEnd && t > glitchEnd) {
      rowShift.fill(0);
      glitchEnd = 0;
      nextGlitch = t + 3.5 + Math.random() * 3;
    }
  };
  const resetGlitch = () => {
    nextGlitch = 2.5;
    glitchEnd = 0;
    rowShift.fill(0);
  };

  return { resize, updateNoise, updateGlitch, resetGlitch, draw };
}
