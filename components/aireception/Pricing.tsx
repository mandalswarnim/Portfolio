import Link from "next/link";
import FadeIn from "@/components/animations/FadeIn";
import StaggerContainer from "@/components/animations/StaggerContainer";
import StaggerItem from "@/components/animations/StaggerItem";
import { btnAccent, btnDark, CREAM, display, SectionHead } from "@/components/PageSections";
import { RECEPTIONIST_SETUP_FEE, RECEPTIONIST_TIERS, type ReceptionistTier } from "@/lib/site";
import PlanButton from "./PlanButton";

/** Pricing chapter of /ai-receptionist. Fees, rates and tier details are set in lib/site.ts. */
export default function Pricing() {
  return (
    <section id="plans" data-bg={CREAM} className="scroll-mt-20 py-28">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHead
          eyebrow="06 / Pricing"
          lines={["Pay for the calls", "you take. Nothing else."]}
          lead="A one-off setup fee, then a per-minute rate for the calls your receptionist answers. Quiet month, smaller bill. Choose a tier by how the agent sounds and how much it can talk about."
          className="mb-10"
        />

        <FadeIn delay={0.05}>
          <div className="mb-12 grid gap-6 rounded-[2rem] bg-accent p-8 text-charcoal md:grid-cols-[auto_1fr] md:items-center md:gap-12 md:p-10">
            <div>
              <p className="mb-1 font-mono text-xs uppercase tracking-[0.2em] text-charcoal/75">Setup · one-off</p>
              <p className={`${display} text-6xl`}>£{RECEPTIONIST_SETUP_FEE}</p>
            </div>
            <div className="grid gap-5 text-sm sm:grid-cols-3">
              {[
                ["Voice", "From a clear standard voice up to a custom voice of your own."],
                ["Conversation", "From guided questions up to free-flowing, tailored conversation."],
                ["Human touch", "How natural the agent sounds: tone, pacing and warmth."],
              ].map(([title, body]) => (
                <div key={title}>
                  <p className="mb-1 font-semibold">{title}</p>
                  <p className="leading-relaxed text-charcoal/70">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        <StaggerContainer className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-4">
          {RECEPTIONIST_TIERS.map((tier, i) => (
            <StaggerItem key={tier.name} className="h-full">
              <TierCard tier={tier} numeral={["I", "II", "III", "IV"][i]} />
            </StaggerItem>
          ))}
        </StaggerContainer>

        <p className="mt-8 max-w-3xl text-sm text-subtle">
          Billed per minute of answered calls, plus the one-off £{RECEPTIONIST_SETUP_FEE} setup. No long-term contract.
          You can change tier or cancel any time.
        </p>
      </div>
    </section>
  );
}

function TierCard({ tier, numeral }: { tier: ReceptionistTier; numeral: string }) {
  return (
    <div
      className={`relative flex h-full flex-col rounded-[2rem] p-8 transition-transform duration-500 ease-out hover:-translate-y-2 ${
        tier.featured
          ? "bg-charcoal text-white shadow-[0_30px_60px_-30px_rgba(30,30,30,0.6)]"
          : "border border-charcoal/10 bg-white text-charcoal"
      }`}
    >
      {tier.featured && (
        <span className="absolute -top-3 left-8 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-charcoal">
          Recommended
        </span>
      )}
      <p
        className={`mb-3 font-mono text-xs uppercase tracking-[0.2em] ${tier.featured ? "text-white/80" : "text-subtle"}`}
      >
        Tier {numeral}
      </p>
      <h3 className={`${display} text-3xl`}>{tier.name}</h3>
      <p className={`mb-4 mt-1 text-sm italic ${tier.featured ? "text-white/55" : "text-subtle"}`}>{tier.meaning}</p>
      <p className={`mb-6 min-h-[2.5rem] text-sm leading-relaxed ${tier.featured ? "text-white/80" : "text-muted"}`}>
        {tier.tagline}
      </p>

      <p className={`mb-6 ${display} text-3xl`}>
        {tier.perMinute === null ? (
          <span className="text-xl">Rate on request</span>
        ) : (
          <>
            £{tier.perMinute.toFixed(2)}
            <span className={`font-sans text-base normal-case ${tier.featured ? "text-white/80" : "text-muted"}`}>
              {" "}
              / min
            </span>
          </>
        )}
      </p>

      <dl className="mb-6 space-y-4">
        {(
          [
            ["Voice", tier.voice],
            ["Conversation", tier.conversation],
            ["Human touch", tier.human],
          ] as const
        ).map(([label, rating]) => (
          <div key={label}>
            <div className="mb-1.5 flex items-center justify-between">
              <dt
                className={`font-mono text-[11px] uppercase tracking-[0.15em] ${tier.featured ? "text-white/80" : "text-subtle"}`}
              >
                {label}
              </dt>
              <span className="flex gap-1" aria-label={`${rating.level} of 4`}>
                {[1, 2, 3, 4].map((n) => (
                  <span
                    key={n}
                    className={`h-1.5 w-5 rounded-full ${
                      n <= rating.level
                        ? tier.featured
                          ? "bg-accent"
                          : "bg-primary"
                        : tier.featured
                          ? "bg-white/15"
                          : "bg-charcoal/10"
                    }`}
                  />
                ))}
              </span>
            </div>
            <dd className={`text-sm ${tier.featured ? "text-white/85" : "text-charcoal"}`}>{rating.label}</dd>
          </div>
        ))}
      </dl>

      {tier.features.length > 0 && (
        <ul className={`mb-6 space-y-2.5 border-t pt-5 ${tier.featured ? "border-white/15" : "border-charcoal/10"}`}>
          {tier.features.map((line) => (
            <li
              key={line}
              className={`flex gap-3 text-sm leading-relaxed ${tier.featured ? "text-white/85" : "text-muted"}`}
            >
              <span className={tier.featured ? "text-accent" : "text-primary"}>✓</span>
              {line}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto space-y-3">
        <PlanButton plan={tier.name} className={`w-full justify-center ${tier.featured ? btnAccent : btnDark}`}>
          {tier.perMinute === null ? `Get ${tier.name} pricing` : `Choose ${tier.name}`}
        </PlanButton>
        <Link
          href="/contact"
          className={`block text-center text-xs underline-offset-4 hover:underline ${tier.featured ? "text-white/55" : "text-subtle"}`}
        >
          or ask me a question
        </Link>
      </div>
    </div>
  );
}
