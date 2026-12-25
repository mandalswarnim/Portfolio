/** A sticker's visible shape and its shadows, worked out once per image load. */

export type Row = { left: number; width: number; top: number; height: number };
const ROWS = 28;
const RAD = Math.PI / 180;

/** One strip per row of the image, spanning its visible pixels, in % of the sticker. */
export function readShape(img: HTMLImageElement, ratio: number): Row[] {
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
export const SHADOW_PAD = 0.2;
const SHADOWS = {
  rest: { blur: 0.025, drop: 0.012, color: "rgb(30 30 30 / 0.34)" },
  lift: { blur: 0.085, drop: 0.06, color: "rgb(30 30 30 / 0.38)" },
};

/** Draws only the image's shadow, falling straight down the screen whatever the sticker's angle. */
export function drawShadow(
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
