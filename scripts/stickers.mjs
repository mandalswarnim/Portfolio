// From repo root on macOS: node scripts/stickers.mjs
// Put additional upright or EXIF-oriented portrait JPEGs in reference photos/cutouts/me/.
import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, parse } from "node:path";

const work = mkdtempSync(join(tmpdir(), "stickers-"));
const base = "reference photos/cutouts";
const out = "public/stickers";
mkdirSync(out, { recursive: true });
const objects = {
  guitar: "Sunburst electric guitar",
  brain: "Cartoon brain with Update selected in a menu",
  elon: "Smiling man in a plaid shirt with one hand raised",
  einstein: "Line drawing of Albert Einstein",
  starship: "Grey line drawing of a Starship rocket",
};
const raw = (data, width, channels = 1) =>
  sharp(data, { raw: { width, height: data.length / width / channels, channels } });
const grey = (image) => image.greyscale().raw().toBuffer();

// Flood the outside only. Interior whites, including the pickguard, stay opaque.
function fillInterior(mask, w) {
  const queue = new Int32Array(mask.length);
  let end = 0;
  function visit(i) {
    if (mask[i] === 0) {
      mask[i] = 1;
      queue[end++] = i;
    }
  }
  for (let i = 0; i < w; i++) {
    visit(i);
    visit(mask.length - 1 - i);
  }
  for (let i = 0; i < mask.length; i += w) {
    visit(i);
    visit(i + w - 1);
  }
  for (let k = 0; k < end; k++) {
    const i = queue[k];
    visit(i - w);
    visit(i + w);
    if (i % w) visit(i - 1);
    if (i % w < w - 1) visit(i + 1);
  }
  return mask.map((v) => (v === 1 ? 0 : 255));
}

// Stamp circular offsets along the perimeter only, clipping at the canvas edges.
function expand(mask, w, r) {
  const dest = Buffer.from(mask);
  const spans = Array.from({ length: r * 2 + 1 }, (_, i) => Math.round(Math.sqrt(r * r - (i - r) ** 2)));
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i] || (mask[i - 1] && mask[i + 1] && mask[i - w] && mask[i + w] && i % w && i % w !== w - 1)) continue;
    const x = i % w;
    for (let dy = -r; dy <= r; dy++) {
      const j = i + dy * w;
      if (j < 0 || j >= mask.length) continue;
      const dx = spans[dy + r];
      dest.fill(255, j - Math.min(x, dx), j + Math.min(w - x, dx + 1));
    }
  }
  return dest;
}

async function portrait(input, w, h, id) {
  const source = join(work, "source.png"),
    file = join(work, "person.png");
  await sharp(input).png().toFile(source);
  try {
    execFileSync("swift", ["scripts/person.swift", source, file]);
  } finally {
    unlinkSync(source);
  }
  const vision = await grey(sharp(file).resize(w, h, { fit: "fill" }));
  unlinkSync(file);
  if (id !== "elon") return vision;
  // Trace the chair-facing side and trim above the knee. Vision supplies
  // the opposite contour, including the face and raised fingers.
  const path =
    "M 200 0 H 530 L 530 77 Q 571 86 594 104 Q 627 126 615 176 L 601 206 Q 612 232 591 254 L 581 268 L 584 281 Q 615 286 616 329 C 643 365 697 378 714 451 Q 735 500 709 557 L 676 640 Q 672 651 659 654 Q 398 706 210 546 Q 199 536 202 518 L 200 450 Z";
  const crop = await grey(
    sharp(
      Buffer.from(
        `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg"><path fill="white" d="${path}"/></svg>`,
      ),
    ).flatten({ background: "black" }),
  );
  return vision.map((v, i) => Math.min(crop[i], Math.max(0, Math.min(255, (v - 130) * 3))));
}

async function build(id, input, alt, kind) {
  const {
    data: rgb,
    info: { width: w, height: h },
  } = await sharp(input).autoOrient().removeAlpha().toColourspace("srgb").raw().toBuffer({ resolveWithObject: true });
  let mask, opacity;
  if (kind === "me" || id === "elon") {
    opacity = await portrait(await raw(rgb, w, 3).png().toBuffer(), w, h, id);
    mask = fillInterior(
      opacity.map((v) => (v >= 128 ? 255 : 0)),
      w,
    );
  } else {
    // Start at the ink, safely darker than the old die line or drop shadow.
    const threshold = { brain: 160, einstein: 110, starship: 175, guitar: 227 }[id];
    mask = fillInterior(
      (await grey(id === "guitar" ? raw(rgb, w, 3).blur(1) : raw(rgb, w, 3))).map((v) => (v < threshold ? 255 : 0)),
      w,
    );
    // Preserve original antialiasing on the white backing.
    opacity = expand(mask, w, 3);
  }
  let left = w,
    right = -1,
    top = h,
    bottom = -1;
  for (let i = 0; i < mask.length; i++)
    if (mask[i]) {
      const x = i % w,
        y = Math.floor(i / w);
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  if (right < 0) throw Error("No subject in " + id);
  const radius = Math.round(0.037 * Math.max(right - left + 1, bottom - top + 1));
  const pad = radius + 5,
    width = right - left + 1 + 2 * pad,
    height = bottom - top + 1 + 2 * pad;
  const silhouette = Buffer.alloc(width * height),
    rgba = Buffer.alloc(width * height * 4, 255);
  for (let y = top - 3; y <= bottom + 3; y++)
    for (let x = left - 3; x <= right + 3; x++) {
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const i = y * w + x,
        j = (y - top + pad) * width + x - left + pad;
      silhouette[j] = mask[i];
      for (let c = 0; c < 3; c++) rgba[4 * j + c] = 255 - Math.round(((255 - rgb[3 * i + c]) * opacity[i]) / 255);
    }
  const edge = fillInterior(expand(silhouette, width, radius), width);
  const alpha = await grey(raw(edge, width).blur(radius * 0.14));
  for (let i = 0; i < alpha.length; i++)
    rgba[4 * i + 3] = Math.min(255, Math.max(0, (alpha[i] - 127.5) * radius * 0.22 + 127.5));
  const image = raw(rgba, width, 4).resize(900, 900, { fit: "inside", withoutEnlargement: true });
  let bytes;
  for (let quality = 96; quality >= 76; quality -= 2) {
    bytes = await image.webp({ quality, effort: 6, smartSubsample: true }).toBuffer();
    if (bytes.length < 120000) break;
  }
  const meta = await sharp(bytes).metadata();
  if (bytes.length >= 120000 || !meta.hasAlpha || meta.exif || meta.icc || meta.xmp || meta.iptc) throw Error(id);
  for (let i = 12; i < bytes.length;) {
    const chunk = bytes.toString("ascii", i, i + 4),
      size = bytes.readUInt32LE(i + 4);
    if (!["VP8X", "VP8 ", "VP8L", "ALPH"].includes(chunk)) throw Error(chunk);
    i += 8 + size + (size % 2);
  }
  writeFileSync(`${out}/${id}.webp`, bytes);
  console.log(id, meta.width, meta.height, bytes.length);
  return { id, src: `/stickers/${id}.webp`, width: meta.width, height: meta.height, alt, kind };
}
const entries = [];
for (const [id, alt] of Object.entries(objects))
  entries.push(await build(id, `${base}/objects/${id}.jpg`, alt, "object"));
for (const name of readdirSync(base + "/me").sort()) {
  if (!/^[^.].*\.jpe?g$/i.test(name)) continue;
  const id =
    "me-" +
    parse(name)
      .name.toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
  if (entries.some((s) => s.id === id)) throw Error("Duplicate id " + id);
  entries.push(await build(id, `${base}/me/${name}`, "Portrait of Swarnim Mandal", "me"));
}
const target = "lib/stickers.ts";
const header = readFileSync(target, "utf8").split("export const stickers:")[0];
const rows = entries.map(
  (s) =>
    "  {\n" +
    Object.entries(s)
      .map(([k, v]) => "    " + k + ": " + JSON.stringify(v) + ",")
      .join("\n") +
    "\n  },",
);
writeFileSync(target, header + "export const stickers: Sticker[] = [\n" + rows.join("\n") + "\n];\n");
const sheet = join(work, "contact.png");
await sharp({
  create: { width: 2700, height: 900 * Math.ceil(entries.length / 3), channels: 3, background: "#C9F27A" },
})
  .composite(
    entries.map(({ src, width, height }, i) => ({
      input: "public" + src,
      left:
        450 * Math.max(0, 3 * (Math.floor(i / 3) + 1) - entries.length) + 900 * (i % 3) + Math.floor((900 - width) / 2),
      top: 900 * Math.floor(i / 3) + Math.floor((900 - height) / 2),
    })),
  )
  .png()
  .toFile(sheet);
console.log(sheet);
