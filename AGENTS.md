# Agent guide

The portfolio of Swarnim Mandal, an AI / software engineer: [swarnimmandal.me](https://swarnimmandal.me). Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v3 and Framer Motion, deployed on Vercel. There is no database or CMS.

This file is the starting point for any coding agent. Read the linked doc before working in its area.

## Commands

Use Node 24 (`.nvmrc`).

| Command             | What it does                                                     |
| ------------------- | ---------------------------------------------------------------- |
| `npm install`       | Install packages (`.npmrc` sets `legacy-peer-deps` on purpose)   |
| `npm run dev`       | Dev server; picks another port if 3000 is taken                  |
| `npm run check`     | Lint, formatting, types, tests and build. Run it before you finish |
| `npm test`          | Tests only (Vitest, `tests/`)                                    |
| `npm run typecheck` | Types only                                                       |
| `npm run format`    | Apply Prettier (120 columns)                                     |

CI runs the same checks plus `npm audit`.

## Where things live

| Path                          | Contents                                                                  |
| ----------------------------- | ------------------------------------------------------------------------- |
| `app/`                        | Routes, metadata, JSON-LD, RSS feed, sitemap, contact API                 |
| `components/PageSections.tsx` | Shared building blocks: `PageHero`, `SectionHead`, `CtaBand`, buttons     |
| `components/home/`            | Homepage: colour chapters, travelling card, expertise rail, stickers      |
| `components/animate-ui/`      | Reveal and hover effects adapted from Animate UI (keep the licence files) |
| `components/animations/`      | Motion wrappers, timing tokens, reduced-motion hook                       |
| `components/aireception/`     | AI Receptionist page parts and the "Try me" call simulator                |
| `components/uav/`, `lib/uav/` | UAV dashboard: the only code that uses three.js, Recharts or Zustand      |
| `lib/theme.ts`                | Brand colours, the single source                                          |
| `lib/site.ts`                 | URLs, CV path, pricing tiers and content switches                         |
| `lib/projects.ts`             | Every project, used by the homepage and `/work`                           |
| `lib/blog.ts`                 | Reads and renders the posts in `content/blog/`                            |
| `scripts/`                    | Sticker cutout tools (macOS)                                              |
| `tests/`                      | Tests for the logic and content in the rows above                         |

## Rules

1. **Never invent facts.** Experience, skills and project claims must match `public/Swarnim CV.pdf`; model results must match `public/uav/data/results.json`. No made-up numbers, testimonials or features. Ask the owner if something is missing.
2. **Merging to `master` deploys the live site.** Work on a branch. Push, merge or deploy only when the owner asks.
3. **Everything is served from this site.** A new outside script, font, image, frame or API is blocked until it is added to the CSP in `next.config.ts`; one that handles personal data also needs a line in `app/privacy/page.tsx`.
4. **Server components by default.** Add `"use client"` only for state, effects or browser APIs. `lib/blog.ts` uses `fs`, so import it only from server code.
5. **Keep three.js, Recharts and Zustand inside `/uav`**, so other pages stay light.
6. **Use the design system.** Colours come from Tailwind tokens or `lib/theme.ts`, never new hex values. Reuse `PageSections`.
7. **Every animation respects reduced motion** and animates only `transform`, its separate properties (`translate`, `rotate`, `scale`), `opacity` or `clip-path`.
8. **Don't upgrade across major versions in passing.** `three` minors count as major. See [architecture](docs/architecture.md#dependencies).
9. **No secrets in the repo.** It is public. `.env.example` lists the variables.

## Common tasks

**Add a project.** Add an entry to `projects` in `lib/projects.ts`; the order there is the display order. It appears on `/work` and the homepage. Use `homeHidden: true` to keep it off the homepage and `homeDesc` for shorter homepage wording. `screen` gives it a full homepage chapter and needs a real screenshot in `public/home/`. Add it to `public/llms.txt` too.

**Add a blog post.** Create `content/blog/<slug>.md`; the filename becomes the URL. Frontmatter: `title`, `date`, `excerpt`, `category`, and optionally `cover` with `coverAlt`, and `project` (an exact title from `lib/projects.ts`). Put images in `public/blog/<slug>/` with EXIF and GPS data removed. The index, RSS feed and sitemap update themselves; add the post to `public/llms.txt`. For a video clip, see [content](docs/content.md#blog).

**Add a page.** Create `app/<route>/page.tsx` with `pageMeta()` from `lib/seo.ts`, wrap the content in `<Chapters>` and build it from `PageSections`. Add the route to `app/sitemap.ts` and, if it belongs in the menu, to `Header.tsx` and `Footer.tsx`.

**Add a sticker.** See [motion](docs/motion.md#stickers).

## Keep in sync

| If you change                       | Also update                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------------- |
| A brand colour in `lib/theme.ts`    | The `data-bg` selectors in `app/globals.css`, which can't read the token              |
| A project, product, price or page   | `public/llms.txt`                                                                     |
| A "Try me" reply in `script.ts`     | Its text in `voice.ts` and the matching mp3 in `public/aireception/voice/`            |
| Who processes visitor data          | `app/privacy/page.tsx`                                                                |
| The logo art, `public/athena.png`   | `app/icon.png`, `app/apple-icon.png`, `public/icon-192.png` and `public/icon-512.png` |
| How something documented here works  | This file or the matching page in `docs/`                                             |

## Read more

- [Architecture](docs/architecture.md): routing, metadata, dependencies. Read before adding routes or packages.
- [Design system](docs/design-system.md): colours, type, page sections, colour chapters. Read before changing UI.
- [Motion](docs/motion.md): reveals, hero portrait, stickers. Read before touching animation.
- [Content](docs/content.md): projects, blog format, site switches. Read before editing content.
- [AI Receptionist](docs/ai-receptionist.md): landing page, call simulator and voice clips.
- [Contact and security](docs/contact-and-security.md): forms, email, analytics, headers.
- [UAV dashboard](docs/uav.md): the `/uav` routes.

## Definition of done

- `npm run check` passes.
- You have looked at the change in a browser at phone and desktop widths, with no console errors. Vercel's analytics scripts fail to load locally; that is expected.
- For motion work, you have also tried it with reduced motion turned on.
- Docs and the "Keep in sync" items are up to date.
- You have told the owner what you changed, what you checked and anything you could not check.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
