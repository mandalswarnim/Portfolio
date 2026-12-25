import type { Metadata } from "next";
import Link from "next/link";
import BookingButton from "@/components/BookingButton";
import FadeIn from "@/components/animations/FadeIn";
import TextReveal from "@/components/animations/TextReveal";
import Chapters from "@/components/home/Chapters";
import Reveal from "@/components/home/Reveal";
import {
  arrow,
  BLUE,
  btnAccent,
  btnOutlineLight,
  CARD_TONES,
  CHARCOAL,
  CREAM,
  display,
  Eyebrow,
  LIME,
  SectionHead,
} from "@/components/PageSections";
import StaggerContainer from "@/components/animations/StaggerContainer";
import StaggerItem from "@/components/animations/StaggerItem";
import EnquiryForm from "@/components/aireception/EnquiryForm";
import LoopVideo from "@/components/aireception/LoopVideo";
import TryMe from "@/components/aireception/TryMe";
import { PhoneIcon } from "@/components/aireception/icons";
import Pricing from "@/components/aireception/Pricing";
import { SAMPLE_CALL_AUDIO, SITE_URL } from "@/lib/site";
import { dataPoints, facts, faqs, features, jsonLd, scenes, steps } from "./content";

export const metadata: Metadata = {
  title: { absolute: "AI Receptionist — 24/7 Call Answering & Booking Capture" },
  description:
    "An AI receptionist that answers every call 24/7, captures customer details through natural conversation, and emails you structured booking requests.",
  openGraph: {
    title: "AI Receptionist — Never miss a call, never lose a booking",
    description:
      "A production-ready AI receptionist that answers calls 24/7 and turns them into booking requests in your inbox. Integrate it into your business.",
    url: `${SITE_URL}/ai-receptionist`,
    siteName: "Swarnim Mandal",
    locale: "en_GB",
    type: "website",
  },
};

function Icon({ path }: { path: string }) {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
  );
}

// Icon tile per CARD_TONES colourway.
const ICON_TONES = ["bg-primary/10 text-primary", "bg-charcoal/10", "bg-white/15", "bg-white/10 text-accent"];

export default function AiReceptionistPage() {
  return (
    <Chapters initial={CHARCOAL}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* ── Hero ─────────────────────────────────────────── */}
      <section data-bg={CHARCOAL} className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <LoopVideo name="hero" />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal/95 via-charcoal/70 to-charcoal/20" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-charcoal to-transparent" />
        </div>
        <div className="mx-auto flex min-h-[calc(100svh-5rem)] max-h-[900px] max-w-6xl flex-col justify-center px-6 py-24">
          <div className="max-w-3xl">
            <FadeIn>
              <span className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-white backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full bg-accent opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                </span>
                AI Receptionist · for small businesses
              </span>
            </FadeIn>

            <TextReveal
              delay={0.1}
              lines={["Never miss a call.", "Never lose a booking."]}
              className={`mb-8 ${display} text-5xl text-white md:text-6xl xl:text-7xl`}
            />

            <FadeIn delay={0.2}>
              <p className="mb-10 max-w-xl text-lg leading-relaxed text-white/80">
                When you can&apos;t pick up, an AI receptionist answers your calls day or night. It takes each
                caller&apos;s details through natural conversation and emails you a clean summary the moment they hang
                up.
              </p>
            </FadeIn>

            <FadeIn delay={0.3}>
              <div className="flex flex-wrap gap-3">
                <a href="#try" className={btnAccent}>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-charcoal text-accent">
                    <PhoneIcon className="h-3 w-3" />
                  </span>
                  Try me — call it now
                </a>
                <a href="#plans" className={btnOutlineLight}>
                  See plans
                </a>
                <BookingButton source="ai-receptionist-hero" label="Book a demo call" className={btnOutlineLight} />
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── Fact strip ───────────────────────────────────── */}
      <section className="border-y border-charcoal/10 bg-accent">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-3 px-6 py-6 md:grid-cols-4">
          {facts.map((fact) => (
            <li key={fact} className="flex items-center gap-2 text-sm font-semibold text-charcoal">
              <span
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-charcoal text-[10px] text-accent"
                aria-hidden
              >
                ✓
              </span>
              {fact}
            </li>
          ))}
        </ul>
      </section>

      {/* ── Scenes ───────────────────────────────────────── */}
      <section data-bg={CREAM} className="py-28">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHead
            eyebrow="01 / The problem"
            lines={["Answer every call,", "even when you can’t"]}
            lead="The phone rings at the worst moments. Every unanswered call is a customer deciding whether to try you again or ring the next business on the list."
          />

          <StaggerContainer className="grid gap-6 sm:grid-cols-2">
            {scenes.map((scene) => (
              <StaggerItem key={scene.video} className="h-full">
                <article className="group h-full overflow-hidden rounded-[2rem] border border-charcoal/10 bg-white transition-all duration-500 ease-out hover:-translate-y-2 hover:shadow-[0_24px_48px_-24px_rgba(30,30,30,0.35)]">
                  <div className="relative aspect-[16/9] overflow-hidden bg-charcoal">
                    <LoopVideo
                      name={scene.video}
                      className="transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-charcoal/60 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.15em] text-white backdrop-blur">
                      {scene.label}
                    </span>
                  </div>
                  <div className="p-8">
                    <h3 className={`mb-3 ${display} text-xl text-charcoal md:text-2xl`}>{scene.title}</h3>
                    <p className="text-sm leading-relaxed text-muted">{scene.description}</p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ── Try me ───────────────────────────────────────── */}
      <section id="try" data-bg={CREAM} className="scroll-mt-20 border-t border-charcoal/10 py-28">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHead
            eyebrow="02 / Try me"
            lines={["Don’t take our word", "for it. Call it."]}
            lead="Pick a business, or type in your own name, then press call. You play the customer. Watch the details fill in on the right, and see the email the business gets when you hang up."
          />
          <FadeIn delay={0.1}>
            <TryMe />
          </FadeIn>
          {SAMPLE_CALL_AUDIO && (
            <div className="mt-14 max-w-xl rounded-[2rem] border border-charcoal/10 bg-white p-6">
              <p className="mb-3 text-sm font-semibold text-charcoal">Listen to a recorded test call</p>
              <audio controls preload="none" src={SAMPLE_CALL_AUDIO} className="w-full" />
            </div>
          )}
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────── */}
      <section data-bg={CHARCOAL} className="py-28 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-2">
          <div>
            <SectionHead light eyebrow="03 / How it works" lines={["Three steps.", "Nothing for", "you to do."]} />
            <StaggerContainer className="space-y-8">
              {steps.map((step) => (
                <StaggerItem key={step.step}>
                  <div className="flex gap-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent font-mono text-sm font-bold text-charcoal">
                      {step.step}
                    </div>
                    <div>
                      <h3 className={`mb-1 ${display} text-lg`}>{step.title}</h3>
                      <p className="text-sm leading-relaxed text-white/80">{step.description}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
          <FadeIn delay={0.15} direction="left">
            <figure className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/5">
              <div className="aspect-[4/3] bg-charcoal">
                <LoopVideo name="followup" />
              </div>
              <figcaption className="px-6 py-4 text-sm text-white/80">
                The summary is waiting whenever you&apos;re ready, with who called, what they need and how urgent it is.
              </figcaption>
            </figure>
          </FadeIn>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────── */}
      <section data-bg={CREAM} className="py-28">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHead
            eyebrow="04 / Features"
            lines={["Everything you need,", "nothing you don’t"]}
            lead="Built for businesses that want to capture every opportunity without adding complexity."
          />

          <StaggerContainer className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <StaggerItem key={feature.title} className="h-full">
                <div
                  className={`flex h-full flex-col rounded-[2rem] p-8 transition-transform duration-500 ease-out hover:-translate-y-2 ${CARD_TONES[i % CARD_TONES.length]}`}
                >
                  <div
                    className={`mb-10 flex h-12 w-12 items-center justify-center rounded-2xl ${ICON_TONES[i % ICON_TONES.length]}`}
                  >
                    <Icon path={feature.icon} />
                  </div>
                  <h3 className={`mb-3 ${display} text-xl`}>{feature.title}</h3>
                  <p className="text-sm leading-relaxed opacity-90">{feature.description}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ── Your callers' data ───────────────────────────── */}
      <section data-bg={BLUE} className="py-28 text-white">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHead
            light
            eyebrow="05 / Trust & Data"
            lines={["Your callers’ data,", "handled properly"]}
            lead="Calls are handled by Twilio and OpenAI; caller details are stored in a database dedicated to your business."
          />

          <StaggerContainer className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {dataPoints.map((point, i) => (
              <StaggerItem key={point.title} className="h-full">
                <div className="flex h-full flex-col rounded-[2rem] border border-white/25 p-8">
                  <span className="mb-8 font-mono text-sm text-white/80">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className={`mb-3 ${display} text-lg`}>{point.title}</h3>
                  <p className="text-sm leading-relaxed text-white/80">{point.description}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <Pricing />

      {/* ── FAQ ──────────────────────────────────────────── */}
      <section data-bg={LIME} className="py-28">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHead eyebrow="07 / FAQ" lines={["Common", "questions"]} className="" />
          </div>
          <FadeIn delay={0.1}>
            <div className="border-t border-charcoal/20">
              {faqs.map((faq) => (
                <details key={faq.q} className="group border-b border-charcoal/20 py-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold text-charcoal">
                    {faq.q}
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-charcoal text-accent transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-4 max-w-2xl leading-relaxed text-charcoal/75">{faq.a}</p>
                </details>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── Enquiry ──────────────────────────────────────── */}
      <section id="enquire" data-bg={CHARCOAL} className="scroll-mt-20 py-28 text-white">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-16 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <FadeIn>
                <Eyebrow light>Built on Twilio · OpenAI · Node.js</Eyebrow>
              </FadeIn>
              <Reveal lines={["Want this on", "your business?"]} className={`mb-8 ${display} text-4xl md:text-5xl`} />
              <FadeIn>
                <p className="mb-10 text-lg text-white/80">
                  I build, deploy, and integrate the AI receptionist into your existing phone line and workflow. Tell me
                  a little about your business and I&apos;ll come back with a quote.
                </p>
                <div className="flex flex-wrap gap-3">
                  <BookingButton source="ai-receptionist-footer" label="Book a demo call" className={btnOutlineLight} />
                  <Link href="/contact" className={btnOutlineLight}>
                    Other questions? {arrow}
                  </Link>
                </div>
              </FadeIn>
            </div>
            <FadeIn delay={0.1}>
              <div className="rounded-[2rem] bg-white p-8 text-charcoal md:p-10">
                <EnquiryForm />
              </div>
            </FadeIn>
          </div>
        </div>
      </section>
    </Chapters>
  );
}
