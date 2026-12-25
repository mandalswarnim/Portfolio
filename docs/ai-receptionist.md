# AI Receptionist

`/ai-receptionist` sells a separate product, [mandalswarnim/ai-receptionist](https://github.com/mandalswarnim/ai-receptionist). Describe only what that product really does: no invented statistics, testimonials or features.

## "Try me" call simulator

It runs entirely in the browser. No AI or phone service is called, and the site's permissions policy blocks the microphone.

- `components/aireception/script.ts`: the dialogue as pure functions. It mirrors the real product's greeting, fields, read-back and closing.
- `components/aireception/voice.ts`: the voice clips and the exact words each one speaks.
- `components/aireception/useCall.ts`: runs a call from ringing to the end, including timers, focus and analytics.
- `components/aireception/useVoice.ts`: plays the clips and handles mute.
- `components/aireception/TryMe.tsx`: the phone, built from `PhonePanels.tsx` and `CapturePanel.tsx`.
- `public/aireception/voice/<id>.mp3`: the recordings.

Each reply returns both its text and the clips to play. Details typed by the visitor use generic clips. **If you change a reply, its clip text and recording must change too**, or the voice and the transcript will disagree. You can't make the recordings from this repo, so ask the owner.

Safari only allows audio that was unlocked by a tap, so `prepareVoice` must run directly inside the click handler.

Every delay in a call goes through `later()` in `useCall.ts`, so hanging up or leaving the page cancels them all.

## Page content, pricing and enquiries

Copy, FAQs and JSON-LD are in `app/ai-receptionist/content.ts`; the layout is in `page.tsx` beside it.

Prices come from `lib/site.ts` and are shown by `components/aireception/Pricing.tsx`. `PlanButton` preselects a plan in `EnquiryForm`, which posts to the same endpoint as the [contact form](contact-and-security.md). The FAQ and its JSON-LD use the same list.

`LoopVideo` plays the silent background clips from `public/aireception/video/`. Each needs an `.mp4` and a `.jpg` poster.
