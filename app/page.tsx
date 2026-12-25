import Image from "next/image";
import Link from "next/link";
import { projectCard, projectTag } from "@/components/animate-ui/editorial/ProjectFrame";
import Sequence from "@/components/animate-ui/editorial/Sequence";
import { Enter, Shot, Step, Words } from "@/components/animate-ui/editorial/Step";
import TextReveal from "@/components/animations/TextReveal";
import HeroPortrait from "@/components/HeroPortrait";
import Chapters from "@/components/home/Chapters";
import ExpertiseRail from "@/components/home/ExpertiseRail";
import Reveal from "@/components/home/Reveal";
import StickerTray from "@/components/home/StickerTray";
import TravelCard from "@/components/home/TravelCard";
import TrackedLink from "@/components/TrackedLink";
import { homeProjects } from "@/lib/projects";
import {
  arrow,
  BLUE,
  btnAccent,
  btnDark,
  btnOutlineDark,
  btnOutlineLight,
  cardLift,
  CHARCOAL,
  CREAM,
  LIME,
} from "@/components/PageSections";
import { CV_DOWNLOAD_NAME, CV_PATH } from "@/lib/site";

const expertise = [
  {
    num: "01",
    title: "AI Applications & Voice Agents",
    desc: "Real-time voice agents and LLM features built on OpenAI, Deepgram, ElevenLabs and Twilio — with structured outputs validated against strict JSON Schemas.",
  },
  {
    num: "02",
    title: "Backend & APIs",
    desc: "TypeScript and Python services with Node.js, Express, FastAPI and Django REST Framework, backed by PostgreSQL and Prisma, tested with Vitest and shipped through CI/CD.",
  },
  {
    num: "03",
    title: "Machine Learning",
    desc: "PyTorch models for prediction and fault diagnosis, evaluated on held-out data to avoid leakage and explained with Integrated Gradients and attention maps.",
  },
  {
    num: "04",
    title: "Full-Stack Web Apps",
    desc: "React and Next.js front ends styled with Tailwind CSS, from interactive dashboards to the product pages that put AI in front of people.",
  },
];

const testimonials = [
  {
    content:
      "Swarnim is an exceptional professional who brings genuine passion and dedication to everything he undertakes. His commitment to excellence and ability to inspire and uplift his team members makes him an invaluable asset to any project.",
    name: "Adrian Mihail",
    role: "Reception Manager, The Oriental Club",
  },
  {
    content:
      "After facing significant academic challenges, Swarnim's patient tutoring and dedication transformed my educational journey. Under his mentorship, I not only passed but gained confidence in both Nepali and Chemistry. His approach made complex subjects accessible.",
    name: "Sudip",
    role: "Former Student",
  },
];

const featured = homeProjects.filter((p) => p.screen);
const moreWork = homeProjects.filter((p) => !p.screen);
const featuredBg = [CHARCOAL, BLUE];

export default function Home() {
  return (
    <Chapters initial={CREAM}>
      {/* ── Story: hero + featured chapters beside the travelling card ── */}
      <div className="mx-auto grid max-w-6xl px-6 lg:grid-cols-2 lg:gap-16">
        <div>
          {/* Hero */}
          <section
            data-bg={CREAM}
            data-card={0}
            className="flex min-h-[calc(100vh-80px)] flex-col justify-center py-12 sm:py-20"
          >
            {/* Entrance: availability, headline lines, portrait, copy, buttons. Settles by about 1.2s. */}
            <Enter>
              <p className="mb-8 font-mono text-xs uppercase tracking-[0.25em] text-primary">
                Available for opportunities · London, UK
              </p>
            </Enter>

            <TextReveal
              delay={0.08}
              lines={["I build AI", "products that", "run in", "production."]}
              className="mb-8 font-display text-[2.6rem] uppercase leading-[0.95] text-charcoal sm:text-5xl xl:text-[3.4rem]"
            />

            <Enter delay={0.36}>
              <p className="mb-4 text-xl leading-snug text-charcoal">
                Voice agents, predictive models, full-stack apps.
              </p>
            </Enter>
            <Enter delay={0.43}>
              <p className="mb-10 max-w-[480px] text-lg leading-relaxed text-muted">
                AI / software engineer with an MSc in Software Engineering (Distinction) from the University of West
                London, and a year of commercial React and Django work for a US healthcare client. Lately: a real-time
                AI phone receptionist, StaffScout (an iMessage sales agent for staffing agencies) and a deep-learning
                predictive-maintenance system for UAV fleets.
              </p>
            </Enter>

            <div className="flex flex-wrap gap-3">
              <Enter delay={0.5} className="flex">
                <Link href="/work" className={btnDark}>
                  View my work {arrow}
                </Link>
              </Enter>
              <Enter delay={0.56} className="flex">
                <Link href="/contact" className={btnOutlineDark}>
                  Get in touch
                </Link>
              </Enter>
              {CV_PATH && (
                <Enter delay={0.62} className="flex">
                  <a href={CV_PATH} download={CV_DOWNLOAD_NAME} className={btnOutlineDark}>
                    Download CV <span aria-hidden>↓</span>
                  </a>
                </Enter>
              )}
            </div>

            <div className="mt-16 lg:hidden">
              <HeroPortrait />
            </div>
          </section>

          {/* Featured projects, one colour chapter each */}
          {featured.map((p, i) => (
            <section
              key={p.title}
              data-bg={featuredBg[i % featuredBg.length]}
              data-card={i + 1}
              className="flex min-h-screen flex-col justify-center py-24 text-white"
            >
              <Sequence>
                <Step>
                  <p className="mb-6 font-mono text-xs uppercase tracking-[0.25em] text-white/80">
                    {String(i + 1).padStart(2, "0")} / {p.category}
                  </p>
                </Step>
                <h2 className="mb-6 font-display text-4xl uppercase leading-[0.95] md:text-5xl">
                  <Words text={p.title} i={1} />
                </h2>
                <Step i={3}>
                  <p className="mb-5 leading-relaxed text-white/80">{p.desc}</p>
                </Step>
                {p.result && (
                  <Step i={4}>
                    <p className="mb-6 leading-relaxed">
                      <span className="font-semibold text-accent">Result:</span> {p.result}
                    </p>
                  </Step>
                )}
                <div className="mb-8 flex flex-wrap gap-1.5">
                  {p.tech.map((t, n) => (
                    <Step
                      as="span"
                      key={t}
                      i={5 + n * 0.7}
                      className="rounded-full border border-white/25 px-3 py-1 text-xs text-white/80"
                    >
                      {t}
                    </Step>
                  ))}
                </div>
                <Step i={8} className="flex flex-wrap gap-3">
                  {p.demo && (
                    <TrackedLink
                      href={p.demo}
                      product={p.title}
                      placement="home-featured"
                      target="demo"
                      className={btnAccent}
                    >
                      Try it {arrow}
                    </TrackedLink>
                  )}
                  {p.post && (
                    <TrackedLink
                      href={p.post}
                      product={p.title}
                      placement="home-featured"
                      target="story"
                      className={btnOutlineLight}
                    >
                      Read the story
                    </TrackedLink>
                  )}
                  {p.link && (
                    <TrackedLink
                      href={p.link}
                      product={p.title}
                      placement="home-featured"
                      target="code"
                      className={btnOutlineLight}
                    >
                      View on GitHub ↗
                    </TrackedLink>
                  )}
                </Step>
              </Sequence>

              <Sequence className="mt-12 lg:hidden">
                <Step className="overflow-hidden rounded-2xl border border-white/10">
                  <div className="relative aspect-[16/10]">
                    <Shot i={1}>
                      <Image
                        src={p.screen!.src}
                        alt={p.screen!.alt}
                        fill
                        sizes="100vw"
                        className="object-cover object-top"
                      />
                    </Shot>
                    {p.screen!.note && (
                      <span className="absolute right-3 top-3 rounded-full bg-charcoal/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/80">
                        {p.screen!.note}
                      </span>
                    )}
                  </div>
                </Step>
              </Sequence>
            </section>
          ))}
        </div>

        <div className="hidden lg:block">
          <div className="sticky top-20 h-[calc(100vh-80px)]">
            <TravelCard screens={featured.map((p) => p.screen!)} />
          </div>
        </div>
      </div>

      {/* ── What I do (sideways rail) ─────────────────────── */}
      <ExpertiseRail items={expertise} bg={CHARCOAL} />

      {/* ── More work ─────────────────────────────────────── */}
      <section data-bg={CREAM} className="py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-4">
            <Reveal
              lines={["More work"]}
              className="font-display text-5xl uppercase leading-[0.95] text-charcoal md:text-7xl"
            />
            <Link href="/work" className="group inline-flex items-center gap-1 text-sm font-semibold text-charcoal">
              All projects {arrow}
            </Link>
          </div>

          {/* One sequence per card: a stagger across the row on desktop, one at a time on phones. */}
          <div className="grid gap-6 md:grid-cols-3">
            {moreWork.map((project, i) => (
              <Sequence key={project.title}>
                <Step i={i} className="h-full">
                  <div
                    className={`flex h-full flex-col border border-charcoal/10 bg-white p-7 ${cardLift} ${projectCard}`}
                  >
                    <span className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-primary">
                      {project.category}
                    </span>
                    <h3 className="mb-3 font-display text-xl uppercase leading-tight text-charcoal">{project.title}</h3>
                    <p className={`flex-1 text-sm leading-relaxed text-muted ${project.result ? "mb-4" : "mb-6"}`}>
                      {project.desc}
                    </p>
                    {project.result && (
                      <p className="mb-6 text-sm leading-relaxed text-charcoal">
                        <span className="font-semibold text-primary">Result:</span> {project.result}
                      </p>
                    )}
                    <div className="mb-6 flex flex-wrap gap-1.5">
                      {project.tech.map((t) => (
                        <span
                          key={t}
                          className={`rounded-full bg-background px-2.5 py-1 text-xs text-subtle ${projectTag}`}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      {project.demo && (
                        <TrackedLink
                          href={project.demo}
                          product={project.title}
                          placement="home-more"
                          target="demo"
                          className="group inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-charcoal transition-transform duration-300 hover:-translate-y-0.5"
                        >
                          Try it {arrow}
                        </TrackedLink>
                      )}
                      {project.post && (
                        <TrackedLink
                          href={project.post}
                          product={project.title}
                          placement="home-more"
                          target="story"
                          className="text-sm font-semibold text-charcoal transition-colors hover:text-primary"
                        >
                          Read the story
                        </TrackedLink>
                      )}
                      {project.link && (
                        <TrackedLink
                          href={project.link}
                          product={project.title}
                          placement="home-more"
                          target="code"
                          className="text-sm font-semibold text-charcoal transition-colors hover:text-primary"
                        >
                          View on GitHub ↗
                        </TrackedLink>
                      )}
                    </div>
                  </div>
                </Step>
              </Sequence>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ──────────────────────────────────── */}
      <section data-bg={LIME} className="pb-14 pt-28">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal
            lines={["Kind words"]}
            className="mb-14 font-display text-5xl uppercase leading-[0.95] text-charcoal md:text-7xl"
          />
          <div className="grid gap-12 md:grid-cols-2 md:gap-16">
            {testimonials.map((t, i) => (
              <Sequence key={t.name}>
                <blockquote>
                  <Step as="p" i={2 + i} className="mb-6 text-xl leading-relaxed text-charcoal">
                    &ldquo;{t.content}&rdquo;
                  </Step>
                  <Step as="footer" i={4 + i}>
                    <span className="block text-sm font-semibold text-charcoal">{t.name}</span>
                    <span className="text-sm text-charcoal/75">{t.role}</span>
                  </Step>
                </blockquote>
              </Sequence>
            ))}
          </div>
        </div>
        <StickerTray />
      </section>

      {/* ── CTA ───────────────────────────────────────────── */}
      <section data-bg={CHARCOAL} className="py-32">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal
            lines={["Have a project", "in mind?"]}
            className="mb-8 font-display text-5xl uppercase leading-[0.95] text-white md:text-8xl"
          />
          <Sequence>
            <Step as="p" i={2} className="mb-10 max-w-xl text-lg text-white/80">
              Open to junior and graduate software, backend and AI engineering roles — and to businesses that want an AI
              receptionist.
            </Step>
            <Step i={3} className="flex flex-wrap gap-3">
              <Link href="/contact" className={btnAccent}>
                Get in touch {arrow}
              </Link>
              <Link href="/about" className={btnOutlineLight}>
                About me
              </Link>
            </Step>
          </Sequence>
        </div>
      </section>
    </Chapters>
  );
}
