import MagneticLink from "@/components/animate-ui/shared/MagneticLink";
import RollingLabel from "@/components/animate-ui/shared/RollingLabel";
import type { ReactNode } from "react";
import FadeIn from "@/components/animations/FadeIn";
import TextReveal from "@/components/animations/TextReveal";
import Reveal from "@/components/home/Reveal";
import { colors } from "@/lib/theme";

/**
 * The homepage design language, shared by every page: colour-chapter
 * backgrounds (pair with <Chapters> + `data-bg`), Archivo Black uppercase
 * headlines, mono eyebrows and pill buttons.
 */

export const CREAM = colors.background;
export const CHARCOAL = colors.charcoal;
export const BLUE = colors.primary;
export const LIME = colors.accent;

const btn = "motion-cta motion-pill inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold";
export const btnAccent = `group ${btn} bg-accent text-charcoal`;
export const btnDark = `group ${btn} bg-charcoal text-white`;
export const btnOutlineDark = `${btn} border border-charcoal/25 text-charcoal`;
export const btnOutlineLight = `${btn} border border-white/30 text-white`;
export const arrow = (
  <span aria-hidden className="motion-arrow">
    →
  </span>
);

/** Card colourways for a row of cards on a cream chapter (cycle by index). */
export const CARD_TONES = [
  "border border-charcoal/10 bg-white text-charcoal",
  "bg-accent text-charcoal",
  "bg-primary text-white",
  "bg-charcoal text-white",
];
/** Rounded white card that lifts on hover, as in the homepage "More work" grid. */
export const cardLift = "motion-card rounded-[2rem]";

export const display = "font-display uppercase leading-[0.95]";

export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`mb-6 font-mono text-xs uppercase tracking-[0.25em] ${light ? "text-white/80" : "text-primary"}`}>
      {children}
    </p>
  );
}

/** Inner-page intro on a cream chapter: eyebrow, masked display headline, lead, optional extras / aside. */
export function PageHero({
  eyebrow,
  lines,
  lead,
  children,
  aside,
}: {
  eyebrow: string;
  lines: ReactNode[];
  lead: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section data-bg={CREAM} className="py-16 md:py-20">
      <div
        className={`mx-auto grid w-full max-w-6xl gap-16 px-6 ${aside ? "lg:grid-cols-[1.2fr_1fr] lg:items-center" : ""}`}
      >
        <div>
          <FadeIn>
            <Eyebrow>{eyebrow}</Eyebrow>
          </FadeIn>
          <TextReveal
            delay={0.1}
            lines={lines}
            className={`mb-8 ${display} text-4xl text-charcoal sm:text-6xl md:text-7xl xl:text-8xl`}
          />
          <FadeIn delay={0.2}>
            <p className="max-w-xl text-lg leading-relaxed text-muted">{lead}</p>
            {children && <div className="mt-10 flex flex-wrap gap-3">{children}</div>}
          </FadeIn>
        </div>
        {aside && (
          <FadeIn delay={0.25} direction="left">
            {aside}
          </FadeIn>
        )}
      </div>
    </section>
  );
}

/** Section title block: optional eyebrow, scroll-revealed display heading, optional lead. */
export function SectionHead({
  eyebrow,
  lines,
  lead,
  light = false,
  className = "mb-14",
}: {
  eyebrow?: string;
  lines: ReactNode[];
  lead?: ReactNode;
  light?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      {eyebrow && (
        <FadeIn>
          <Eyebrow light={light}>{eyebrow}</Eyebrow>
        </FadeIn>
      )}
      <Reveal lines={lines} className={`${display} text-4xl md:text-6xl ${light ? "text-white" : "text-charcoal"}`} />
      {lead && (
        <FadeIn delay={0.1}>
          <p className={`mt-6 max-w-2xl text-lg leading-relaxed ${light ? "text-white/80" : "text-muted"}`}>{lead}</p>
        </FadeIn>
      )}
    </div>
  );
}

/** Closing call to action as a full charcoal chapter, like the end of the homepage. */
export function CtaBand({ lines, text, children }: { lines: ReactNode[]; text: ReactNode; children?: ReactNode }) {
  return (
    <section data-bg={CHARCOAL} className="py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal lines={lines} className={`mb-8 ${display} text-5xl text-white md:text-8xl`} />
        <FadeIn>
          <p className="mb-10 max-w-xl text-lg text-white/80">{text}</p>
          <div className="flex flex-wrap gap-3">
            <MagneticLink href="/contact" className={btnAccent}>
              <RollingLabel>Get in touch</RollingLabel> {arrow}
            </MagneticLink>
            {children}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
