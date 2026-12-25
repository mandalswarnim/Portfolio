# Design system

## Colours

Defined once in `lib/theme.ts`. Use Tailwind classes (`bg-accent`) in markup, `theme("colors.accent")` in CSS files, and import `colors` in TypeScript.

| Token             | Hex       | Use                                   |
| ----------------- | --------- | ------------------------------------- |
| `background`      | `#FAF8F4` | Page background, cream chapters       |
| `foreground`      | `#1C1612` | Body text                             |
| `surface`         | `#F0EBE3` | Cards, alternate sections             |
| `divider`         | `#E2D9CE` | Borders and rules                     |
| `primary`         | `#2D5FA3` | Links, category labels, blue chapters |
| `charcoal`        | `#1E1E1E` | Dark chapters, dark buttons           |
| `accent`          | `#C9F27A` | Main buttons, lime chapters           |
| `muted`           | `#6B6259` | Secondary text                        |
| `subtle`          | `#736960` | Tertiary text and labels              |
| `status.nominal`  | `#4A7C59` | UAV dashboard: healthy                |
| `status.warning`  | `#A8741A` | UAV dashboard: degrading              |
| `status.critical` | `#A63D2F` | UAV dashboard: critical               |

## Type

Fonts load through `next/font` in `app/layout.tsx`: `font-sans` (Inter, body), `font-serif` (Playfair Display) and `font-display` (Archivo Black, uppercase headlines). Keep the base size of page headlines at `text-4xl` or smaller: long words such as MAINTENANCE overflow a phone at 48px.

## Page sections

`components/PageSections.tsx` holds the shared pieces:

- `PageHero`: cream intro with an eyebrow, headline, lead text and optional `aside`
- `SectionHead`: heading revealed on scroll; use `light` on dark chapters
- `CtaBand`: charcoal closing section
- `btnAccent`, `btnDark`, `btnOutlineDark`, `btnOutlineLight` and `arrow`: buttons
- `CARD_TONES` and `cardLift`: card styles
- `CREAM`, `CHARCOAL`, `BLUE`, `LIME`: chapter colours

Two link helpers: `SmartLink` renders `next/link` for site paths and a new-tab link for full URLs. `TrackedLink` does the same for products and also records the click.

## Colour chapters

Pages are wrapped in `components/home/Chapters.tsx`. Any element inside with `data-bg="#hex"` is a chapter: when it crosses the middle of the screen, the page background and header ease to its colour.

- Sections stay transparent. The colour is painted on the wrapper.
- Chapters whose colour isn't the current one are faded out by `[data-chapters-ready]` in `app/globals.css`, so text never sits on the wrong colour.
- Use only the four chapter colours. `globals.css` repeats them in selectors that apply without JavaScript or with reduced motion.
- `data-card` picks the card shown in the homepage's `TravelCard`.

## Blog text

Posts use `prose prose-stone` from `@tailwindcss/typography`. The Tailwind config maps its colours to the tokens above.
