# Content

Check every claim against `public/Swarnim CV.pdf`. If a fact isn't there or elsewhere in the repo, ask the owner.

## Projects

`lib/projects.ts` is the only list; the `Project` type explains each field. `/work` shows every project. The homepage shows those without `homeHidden`, using the first three `tech` tags. `result` is a single measured outcome. `post` links to the blog story.

## Blog

Posts are first-person build stories in `content/blog/`, and every detail comes from the owner. `BLOG_ENABLED` in `lib/blog.ts` switches the whole blog on or off.

- The reading time is worked out from the text.
- `cover` is used on the index and as the social image.
- The folder can be opened as an Obsidian vault: `[[slug]]`, `[[slug|Label]]` and `![[image.png]]` are converted, and embedded images resolve to `public/blog/`.
- Raw HTML is removed when a post is rendered.

For a YouTube clip, put this on its own line, with times in seconds:

```text
::youtube{id=VIDEO_ID start=10 end=60 poster=/blog/<slug>/poster.jpg title="What it shows"}
```

`id` and `poster` are required. The page shows the local poster and contacts YouTube only after the visitor presses play.

## About page

Facts, skills and the timeline are in `app/about/content.ts`; the layout is in `page.tsx` beside it.

## Site switches

`lib/site.ts` holds site-wide settings. The matching UI stays hidden while a value is `null` or empty.

| Setting                                        | Controls                                            |
| ---------------------------------------------- | --------------------------------------------------- |
| `CV_PATH`, `CV_DOWNLOAD_NAME`                  | CV download buttons                                 |
| `BOOKING_URL` (from `NEXT_PUBLIC_BOOKING_URL`) | "Book a call" buttons                               |
| `RECEPTIONIST_SETUP_FEE`, `RECEPTIONIST_TIERS` | Pricing; a null `perMinute` shows "Rate on request" |
| `SAMPLE_CALL_AUDIO`                            | Sample call player                                  |
