# Contact and security

## Forms

`/contact` and the AI Receptionist enquiry form both use `useEnquiryForm` from `lib/contact-client.ts` and post to `app/api/contact/route.ts`. The enquiry form adds a `details` map. Email is sent through the Resend REST API, without an SDK.

| Variable                  | Purpose                                                                    |
| ------------------------- | -------------------------------------------------------------------------- |
| `RESEND_API_KEY`          | Required to send email                                                     |
| `CONTACT_FROM`            | Sender on a verified domain; also turns on the acknowledgement to visitors |
| `NEXT_PUBLIC_BOOKING_URL` | Shows the "Book a call" buttons                                            |

Keep these protections:

- Only same-origin requests are accepted, payloads are validated and field lengths are capped.
- Spam checks return success, so bots don't retry.
- The rate limit is kept in memory per server instance, so it is a best effort only.
- Visitor text is escaped in the owner's email.
- The acknowledgement never includes visitor text. Otherwise the form could send anyone's words from this domain.

Don't submit the live forms when testing; they send real email.

## Analytics

Vercel Analytics and Speed Insights load in the root layout.

| Event                            | Fired by        | Properties                       |
| -------------------------------- | --------------- | -------------------------------- |
| `contact_submitted`              | Both forms      | `source`                         |
| `booking_clicked`                | `BookingButton` | `source`                         |
| `demo_started`, `demo_completed` | "Try me"        | `business`; `custom` on start    |
| `plan_selected`                  | `PlanButton`    | `plan`                           |
| `product_clicked`                | `TrackedLink`   | `product`, `placement`, `target` |

`withUtm()` in `lib/links.ts` adds campaign tags to links to the owner's own product subdomains. Use `TrackedLink` for project links so this happens automatically.

## Headers

`next.config.ts` sends a strict Content Security Policy, HSTS, frame, referrer and permissions policies on every route. Everything is same-origin except `youtube-nocookie.com` frames for blog clips. Microphone and camera are blocked.

`public/.well-known/security.txt` has an `Expires` date that needs renewing by December 2027.
