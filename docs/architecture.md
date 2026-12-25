# Architecture

## Layout and routing

- `app/layout.tsx` wraps every page in `Header` and `Footer`, and adds `pt-20` to clear the fixed 80px header. It also sets `metadataBase`, the title template (`%s — Swarnim Mandal`), the canonical URL, and the `Person` and `WebSite` JSON-LD.
- `app/template.tsx` wraps each route in `PageTransition`.
- `app/not-found.tsx` is the 404 page. `app/error.tsx` and `app/global-error.tsx` are the error screens. `global-error.tsx` replaces the root layout, so it can't rely on Tailwind or the global styles.
- `next.config.ts` sets the security headers and redirects `www.` to the bare domain.

| Route              | Purpose                                                     |
| ------------------ | ----------------------------------------------------------- |
| `/`                | Hero, featured projects, more work, expertise, testimonials |
| `/about`           | Background, skills, experience                              |
| `/work`            | Every project                                               |
| `/services`        | Products on offer: AI Receptionist and StaffScout           |
| `/ai-receptionist` | Sales page with the call simulator                          |
| `/blog`            | Posts from `content/blog/`, with an RSS feed                |
| `/contact`         | Contact form                                                |
| `/privacy`         | Privacy policy                                              |
| `/uav/*`           | [UAV dashboard](uav.md)                                     |

The "Email" link in the footer goes to `/contact`. The email address itself is shown only on `/contact`, `/privacy` and in form error messages.

Long page copy sits in a `content.ts` next to its `page.tsx` (About and AI Receptionist).

## Metadata

- Ordinary pages use `pageMeta()` from `lib/seo.ts`. A route that sets `openGraph` replaces the root block entirely, so each page supplies its own.
- Client-component pages can't export metadata. Their titles live in a small `layout.tsx` next to the page (`/contact` and the `/uav` sub-routes).
- Social images come from `app/opengraph-image.tsx` and `app/ai-receptionist/opengraph-image.tsx`, both using `lib/og.tsx`.
- `/ai-receptionist` adds `Service` and `FAQPage` JSON-LD, `/services` adds `SoftwareApplication` for StaffScout, and each post adds `BlogPosting`.

## Dependencies

Routine updates stay within each package's current major version; Dependabot proposes them weekly. Major upgrades (Tailwind 4, Framer Motion, ESLint 10, TypeScript 7) are separate, deliberate migrations. So are `three` minors, because it is still 0.x.

Leave these in place until their reason is gone:

| Setting                                          | Reason                                                                             | Remove when                                    |
| ------------------------------------------------ | ---------------------------------------------------------------------------------- | ---------------------------------------------- |
| `overrides`: `postcss-selector-parser`           | Clears GHSA-rj75-hqrm-r3gf; Tailwind 3 and its typography plugin still ask for 6.x | Both depend on 7.x                             |
| `overrides`: `minimatch` under typescript-estree | Clears GHSA-g3hv-75wg-m249 and GHSA-3924-r96c-gp9w (lint only)                     | typescript-eslint depends on a patched version |
| `legacy-peer-deps` in `.npmrc`                   | `@vercel/analytics` lists an optional Remix peer that conflicts with React 19      | That peer range allows React 19                |

`vite` is listed only because `legacy-peer-deps` stops npm from installing it for Vitest.

`experimental.agentUpgrade: "security"` in `next.config.ts` was added by Next's own upgrade tool. `next dev` writes the marked blocks at the end of `AGENTS.md` and puts them back if they are removed, so leave them there and commit any update.
