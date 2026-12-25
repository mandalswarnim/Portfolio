# Motion

Timing and easing values are in `components/animations/tokens.ts`; the root layout passes them to CSS as variables. `MotionProvider` applies the visitor's reduced-motion setting to Framer Motion. CSS and canvas code must check it themselves.

## Choosing a reveal

| Need                                             | Use                                                                         |
| ------------------------------------------------ | --------------------------------------------------------------------------- |
| Content inside a colour chapter                  | `<Sequence>` with `<Step>`, `<Slide>`, `<MaskLines>`, `<Words>` or `<Shot>` |
| Content on screen at first paint                 | `<Enter>`: plain CSS, no waiting for JavaScript                             |
| A display heading                                | `Reveal`, or `TextReveal` in a hero                                         |
| A simple fade or staggered list on an inner page | `FadeIn`, `StaggerContainer` with `StaggerItem`                             |

The first two rows live in `components/animate-ui/editorial/`. `Sequence` waits until its content is on screen and its chapter's colour is showing, then plays once. It never hides something the visitor can already see. `i` sets the order inside a sequence; don't nest sequences.

Code in `components/animate-ui/` is adapted from Animate UI. Keep its licence files and add new adaptations to their list.

## Hero portrait

`components/HeroPortrait.tsx` plays a short clip once, drawn live as ASCII on a canvas, and holds the last frame. The canvas code is in `components/hero/`: `asciiPortrait.ts` runs the intro, lens and draw loop, and `asciiRenderer.ts` draws the characters. The cursor becomes a lens that shows the real video.

- It starts when the card is at least half on screen.
- Touch screens get one automatic lens reveal after the clip; a tap replays it.
- If autoplay is blocked it shows the last frame. With reduced motion it shows a still.
- `portrait-start.jpg` must match the clip's first frame and `portrait.jpg` its last.

## Stickers

`components/home/StickerTray.tsx` is the set of draggable stickers under the testimonials. Its parts are in `components/home/stickers/`:

- `layout.ts`: where each sticker rests and which side it enters from
- `physics.ts`: dragging, throwing and the constants that tune the feel
- `shape.ts`: outlines and shadows read from the image

To add one on macOS:

1. Put the source photo in `reference photos/cutouts/me/` (portraits). This folder is ignored by git. A new object also needs an entry and a cutout threshold in `scripts/stickers.mjs`.
2. Run `node scripts/stickers.mjs`. It writes `public/stickers/<id>.webp`, with the white border included, and updates `lib/stickers.ts`.
3. Give it a place in the `spots` map in `layout.ts`. Without one it takes the next `spare` place; there is room for ten in total.

Only use images the owner has the right to publish.

How it works:

- One physics loop writes motion values and runs only while something moves. Keep it free of React state and layout reads.
- Never animate `filter` or `box-shadow`. The two shadows are small canvases drawn once per image and cross-faded.
- Three nested elements do separate jobs: `.anchor` holds the place and stacking, `<Slide>` runs the entrance, and `.sticker` takes the drag transform.
- A sticker grabbed during its entrance hands its position to the physics in `Body.takeOver`.
- The grab area follows the visible shape, so phones can still scroll between stickers.
