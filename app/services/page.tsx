import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import BookingButton from "@/components/BookingButton";
import FadeIn from "@/components/animations/FadeIn";
import StaggerContainer from "@/components/animations/StaggerContainer";
import StaggerItem from "@/components/animations/StaggerItem";
import Chapters from "@/components/home/Chapters";
import Reveal from "@/components/home/Reveal";
import TrackedLink from "@/components/TrackedLink";
import {
  arrow,
  BLUE,
  btnAccent,
  btnOutlineDark,
  btnOutlineLight,
  CARD_TONES,
  CHARCOAL,
  CREAM,
  CtaBand,
  display,
  Eyebrow,
  PageHero,
  SectionHead,
} from "@/components/PageSections";
import { withUtm } from "@/lib/links";
import { RECEPTIONIST_SETUP_FEE, SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  "Services",
  "AI Receptionist, an AI phone agent that answers your business calls 24/7, and StaffScout, an iMessage sales agent that finds London venues hiring staff this week.",
  "/services",
);

const STAFFSCOUT_URL = "https://staffscout.swarnimmandal.me";
const STAFFSCOUT_PRICE = 49; // GBP a month, team of up to five
const STAFFSCOUT_TRIAL_DAYS = 14;

const staffscoutPoints = [
  "Runs in iMessage: text it from the phone you already have, no new app to learn",
  "Reads new London hospitality and security job ads and ranks the venues hiring right now",
  "Reply “pitch 1” and it drafts the first message to that venue, built around the roles they're hiring for",
  `${STAFFSCOUT_TRIAL_DAYS}-day free trial with no card, then £${STAFFSCOUT_PRICE} a month for up to five people`,
];

const staffscoutJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "StaffScout",
  url: STAFFSCOUT_URL,
  applicationCategory: "BusinessApplication",
  description:
    "An iMessage sales agent for hospitality and security staffing agencies: it finds the London venues hiring this week, ranks them by urgency and drafts the first outreach message.",
  offers: {
    "@type": "Offer",
    price: STAFFSCOUT_PRICE,
    priceCurrency: "GBP",
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: STAFFSCOUT_PRICE,
      priceCurrency: "GBP",
      unitCode: "MON",
      referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" },
    },
  },
  author: { "@type": "Person", "@id": `${SITE_URL}/#person`, name: "Swarnim Mandal", url: SITE_URL },
};

const receptionistPoints = [
  "Answers business calls 24/7, including the ones you miss",
  "Captures customer and booking details through natural conversation",
  "Emails a structured lead the moment the call ends",
  `£${RECEPTIONIST_SETUP_FEE} one-off setup, then billed per answered minute`,
];

const process = [
  { step: "01", title: "Discovery", desc: "Understand your goals, constraints, and the problem worth solving." },
  { step: "02", title: "Planning", desc: "Define scope, architecture, and a realistic roadmap." },
  { step: "03", title: "Development", desc: "Build iteratively with clean, tested, documented code." },
  { step: "04", title: "Delivery", desc: "Deploy, monitor, hand off — and stay available." },
];

export default function Services() {
  return (
    <Chapters initial={CREAM}>
      <PageHero
        eyebrow="Services"
        lines={["What I", "offer"]}
        lead={
          <>
            An AI receptionist that answers your business calls so you don&apos;t lose bookings while you&apos;re busy
            or closed, and StaffScout, a sales agent you text to find the London venues that need staff this week.
          </>
        }
      >
        <a href="#receptionist" className={btnOutlineDark}>
          AI Receptionist ↓
        </a>
        <a href="#staffscout" className={btnOutlineDark}>
          StaffScout ↓
        </a>
      </PageHero>

      {/* ── AI Receptionist ──────────────────────────────── */}
      <section id="receptionist" data-bg={CHARCOAL} className="scroll-mt-20 py-28 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-2">
          <div>
            <FadeIn>
              <Eyebrow light>01 / Conversational AI</Eyebrow>
            </FadeIn>
            <Reveal lines={["AI", "Receptionist"]} className={`mb-6 ${display} text-4xl sm:text-5xl md:text-6xl`} />
            <FadeIn delay={0.1}>
              <p className="mb-8 text-lg leading-relaxed text-white/80">
                A real-time voice agent built on Twilio, OpenAI and Deepgram. It picks up when you can&apos;t, has a
                natural conversation with the caller, and sends you everything you need to call them back or confirm the
                booking.
              </p>
              <ul className="mb-10 space-y-3">
                {receptionistPoints.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-white/85">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-charcoal">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-3">
                <Link href="/ai-receptionist" className={btnAccent}>
                  See how it works {arrow}
                </Link>
                <BookingButton source="services" className={btnOutlineLight} />
              </div>
            </FadeIn>
          </div>

          <FadeIn delay={0.15} direction="left">
            <Link
              href="/ai-receptionist"
              className="block overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)] transition-transform duration-500 hover:-translate-y-1"
            >
              <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="ml-3 truncate font-mono text-[11px] text-white/80">
                  swarnimmandal.me/ai-receptionist
                </span>
              </div>
              <div className="relative aspect-[16/10]">
                <Image
                  src="/home/receptionist.jpg"
                  alt="AI Receptionist landing page"
                  fill
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="object-cover object-top"
                />
              </div>
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* ── StaffScout ───────────────────────────────────── */}
      <section id="staffscout" data-bg={BLUE} className="scroll-mt-20 py-28 text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(staffscoutJsonLd).replace(/</g, "\\u003c") }}
        />
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-2">
          <div>
            <FadeIn>
              <Eyebrow light>02 / AI Agents</Eyebrow>
            </FadeIn>
            <Reveal lines={["StaffScout"]} className={`mb-6 ${display} text-4xl sm:text-5xl md:text-6xl`} />
            <FadeIn delay={0.1}>
              <p className="mb-8 text-lg leading-relaxed text-white/80">
                A sales agent for small hospitality and security staffing agencies. Supplying staff isn&apos;t the hard
                part, finding clients is. Text StaffScout something like &ldquo;hotels hiring chefs&rdquo; and it comes
                back with the venues that need people this week.
              </p>
              <ul className="mb-10 space-y-3">
                {staffscoutPoints.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-white/90">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-charcoal">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-3">
                <TrackedLink
                  href={STAFFSCOUT_URL}
                  product="StaffScout"
                  placement="services"
                  target="demo"
                  className={btnAccent}
                >
                  Start free trial {arrow}
                </TrackedLink>
                <TrackedLink
                  href="/blog/merry-shipmas-london"
                  product="StaffScout"
                  placement="services"
                  target="story"
                  className={btnOutlineLight}
                >
                  Read the story
                </TrackedLink>
              </div>
            </FadeIn>
          </div>

          <FadeIn delay={0.15} direction="left">
            <a
              href={withUtm(STAFFSCOUT_URL, "services")}
              target="_blank"
              rel="noopener noreferrer"
              className="block overflow-hidden rounded-2xl border border-white/15 bg-white/5 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)] transition-transform duration-500 hover:-translate-y-1"
            >
              <div className="flex items-center gap-2 border-b border-white/15 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                <span className="ml-3 truncate font-mono text-[11px] text-white/80">staffscout.swarnimmandal.me</span>
                <span className="ml-auto shrink-0 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/80">
                  Sample data
                </span>
              </div>
              <div className="relative aspect-[16/10]">
                <Image
                  src="/home/staffscout.jpg"
                  alt="StaffScout landing page with the iMessage agent and venue dashboard"
                  fill
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="object-cover object-top"
                />
              </div>
            </a>
          </FadeIn>
        </div>
      </section>

      {/* ── Process ──────────────────────────────────────── */}
      <section data-bg={CREAM} className="py-28">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHead eyebrow="03 / Process" lines={["How I", "work"]} />
          <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((step, i) => (
              <StaggerItem key={step.step} className="h-full">
                <div
                  className={`flex h-full min-h-[280px] flex-col rounded-[2rem] p-8 transition-transform duration-500 ease-out hover:-translate-y-2 ${CARD_TONES[i % CARD_TONES.length]}`}
                >
                  <span className="mb-auto font-mono text-sm opacity-60">{step.step}</span>
                  <h3 className={`mb-3 mt-10 ${display} text-2xl`}>{step.title}</h3>
                  <p className="text-sm leading-relaxed opacity-80">{step.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <CtaBand lines={["Ready to", "start?"]} text="Let's discuss your project.">
        <BookingButton source="services" className={btnOutlineLight} />
      </CtaBand>
    </Chapters>
  );
}
