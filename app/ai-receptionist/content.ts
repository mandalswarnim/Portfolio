// Copy and structured data for the /ai-receptionist page (layout is in page.tsx).
// Prices and tiers live in lib/site.ts.

import { RECEPTIONIST_SETUP_FEE, SITE_URL } from "@/lib/site";

// `video` names a loop in public/aireception/video/ (see LoopVideo).
export const scenes = [
  {
    video: "after-hours",
    label: "After hours",
    title: "Calls land when you're closed",
    description:
      "Evenings, weekends and lunch breaks are when many customers finally get round to calling — and reach voicemail.",
  },
  {
    video: "dental",
    label: "Mid-appointment",
    title: "You can't put down what you're doing",
    description:
      "With a patient in the chair or a client in front of you, the phone rings out. Most callers won't leave a message.",
  },
  {
    video: "trades",
    label: "On the job",
    title: "Your hands are full",
    description:
      "Up a ladder or under a sink, picking up isn't an option — and calling back an hour later is often too late.",
  },
  {
    video: "salon",
    label: "Fully booked",
    title: "They call someone else",
    description:
      "A caller who doesn't get through usually tries the next business on the list rather than waiting for a callback.",
  },
];

export const facts = [
  "Answers 24/7",
  "Keeps your existing number",
  "Summary email after every call",
  `£${RECEPTIONIST_SETUP_FEE} setup, then pay per minute`,
];

export const steps = [
  {
    step: "01",
    title: "Customer calls",
    description:
      "A customer dials your business number. Instead of voicemail or endless ringing, they're greeted by a friendly AI voice.",
  },
  {
    step: "02",
    title: "AI handles it",
    description:
      "The AI introduces itself as a virtual assistant, has a natural conversation, and captures the caller's details and what they need.",
  },
  {
    step: "03",
    title: "You get the booking",
    description:
      "When the call ends, a structured summary with the full transcript lands in your inbox, ready for you to call back.",
  },
];

export const features = [
  {
    title: "24/7 availability",
    description: "Never sleeps, takes breaks, or calls in sick. Every call answered, day or night.",
    icon: "M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    title: "Smart conversations",
    description: "Natural-language AI that understands context, handles follow-ups, and adapts to your business.",
    icon: "M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z",
  },
  {
    title: "Instant email alerts",
    description:
      "A structured summary in your inbox the moment a call ends — caller details, their message and an urgency level.",
    icon: "M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0",
  },
  {
    title: "Easy integration",
    description: "Keep your existing number. Set it to forward unanswered calls and the AI picks up — no new hardware.",
    icon: "M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244",
  },
  {
    title: "Call history & transcripts",
    description:
      "Every call is logged with its transcript and extracted details, so nothing depends on memory or scribbled notes.",
    icon: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z",
  },
  {
    title: "Urgency flagging",
    description:
      "Each call is rated from low to urgent, so the callbacks that matter most rise to the top of your inbox.",
    icon: "M10.5 21l5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 016-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495A18.023 18.023 0 0112 15.75",
  },
];

export const dataPoints = [
  {
    title: "Callers know it's an AI",
    description: "The receptionist introduces itself as a virtual assistant at the start of every call.",
  },
  {
    title: "Only what you need",
    description:
      "It collects the details needed to call someone back: name, company, phone, email, message and urgency.",
  },
  {
    title: "Recording is optional",
    description:
      "Transcripts are built from the conversation itself. Audio recording is off unless you choose to enable it.",
  },
  {
    title: "Deleted on request",
    description:
      "Call records can be deleted individually, and everything is exported to you and removed if you leave.",
  },
];

export const faqs = [
  {
    q: "Do I need a new phone number?",
    a: "No. You keep your existing number and set it to forward calls you don't answer. Customers dial you exactly as they do now.",
  },
  {
    q: "Does it book appointments into my calendar?",
    a: "Not directly. It takes the caller's details and what they need, then emails you a structured summary so you can confirm the booking yourself.",
  },
  {
    q: "Will callers know they're talking to an AI?",
    a: "Yes. It introduces itself as a virtual assistant at the start of every call, and if a caller asks directly it never claims to be human.",
  },
  {
    q: "What does it cost to run?",
    a: `A one-off £${RECEPTIONIST_SETUP_FEE} setup fee, then a per-minute rate for the calls your receptionist answers. The rate depends on the tier you choose (Agathos, Arete, Aristeia or Axiom), which sets the voice, how conversational the agent is and how natural it sounds.`,
  },
  {
    q: "Is there a contract?",
    a: "No long-term contract. You pay for the minutes you use, can change tier or cancel any time, and your call records are exported to you when you leave.",
  },
  {
    q: "Can the receptionist use my own voice?",
    a: "Yes, on the Axiom tier. The lower tiers use a standard or premium voice, chosen to suit your business.",
  },
  {
    q: "Can I get alerts somewhere other than email?",
    a: "Yes. As well as the summary email, call summaries can be posted to a Slack channel so the whole team sees them.",
  },
  {
    q: "How long does setup take?",
    a: "Once we've agreed what the receptionist should say and ask, going live is a matter of configuring forwarding and running test calls together.",
  },
  {
    q: "What happens if the AI can't help?",
    a: "It never pretends to. It takes a message with the caller's details and urgency so you can follow up personally.",
  },
];

// The FAQPage entry is built from `faqs`, so search engines see the same answers as visitors.
export const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "AI Receptionist",
    serviceType: "AI phone answering",
    url: `${SITE_URL}/ai-receptionist`,
    areaServed: "GB",
    provider: { "@type": "Person", "@id": `${SITE_URL}/#person`, name: "Swarnim Mandal", url: SITE_URL },
    description:
      "An AI receptionist that answers unanswered business calls, captures caller details and emails a structured summary.",
    offers: {
      "@type": "Offer",
      name: "Setup",
      price: RECEPTIONIST_SETUP_FEE,
      priceCurrency: "GBP",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  },
];
