import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import ProjectFrame, { projectCard, projectScope, projectTag } from "@/components/animate-ui/editorial/ProjectFrame";
import Sequence from "@/components/animate-ui/editorial/Sequence";
import { Enter, Step, Words } from "@/components/animate-ui/editorial/Step";
import Chapters from "@/components/home/Chapters";
import SmartLink from "@/components/SmartLink";
import TrackedLink from "@/components/TrackedLink";
import {
  arrow,
  BLUE,
  btnAccent,
  btnOutlineDark,
  btnOutlineLight,
  cardLift,
  CHARCOAL,
  CREAM,
  CtaBand,
  display,
  Eyebrow,
  PageHero,
  SectionHead,
} from "@/components/PageSections";
import { projects } from "@/lib/projects";
import { GITHUB_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  "Work",
  "Projects and open-source work by Swarnim Mandal: voice agents, predictive models and full-stack apps.",
  "/work",
);

const featured = projects.filter((p) => p.screen);
const others = projects.filter((p) => !p.screen);
const featuredBg = [CHARCOAL, BLUE];

export default function Work() {
  return (
    <Chapters initial={CREAM}>
      <PageHero
        eyebrow={`Work · ${projects.length} projects`}
        lines={["What I", "build"]}
        lead={
          <Enter as="span" delay={0.3} className="block">
            A selection of what I&apos;ve built, from a real-time AI voice agent to deep-learning models and the
            full-stack apps that put them in front of people.
          </Enter>
        }
      >
        <Enter delay={0.38} className="flex">
          <a href="#featured" className={btnOutlineDark}>
            Featured projects ↓
          </a>
        </Enter>
      </PageHero>

      {/* ── Featured: one colour chapter each ─────────────── */}
      <div id="featured" className="scroll-mt-20">
        {featured.map((p, i) => (
          <section key={p.title} data-bg={featuredBg[i % featuredBg.length]} className="py-28 text-white">
            <div className={`mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-2 ${projectScope}`}>
              <Sequence>
                <Step>
                  <Eyebrow light>
                    {String(i + 1).padStart(2, "0")} / {p.category}
                  </Eyebrow>
                </Step>
                <h2 className={`mb-6 ${display} text-4xl md:text-5xl`}>
                  <Words text={p.title} i={1} />
                </h2>
                <Step as="p" i={3} className="mb-5 leading-relaxed text-white/80">
                  {p.desc}
                </Step>
                {p.result && (
                  <Step as="p" i={4} className="mb-6 leading-relaxed">
                    <span className="font-semibold text-accent">Result:</span> {p.result}
                  </Step>
                )}
                <div className="mb-8 flex flex-wrap gap-1.5">
                  {p.tech.map((t, n) => (
                    <Step
                      key={t}
                      as="span"
                      i={5 + n * 0.7}
                      className="rounded-full border border-white/25 px-3 py-1 text-xs text-white/80"
                    >
                      {t}
                    </Step>
                  ))}
                </div>
                <Step i={5 + p.tech.length * 0.7} className="flex flex-wrap gap-3">
                  {p.demo && (
                    <TrackedLink
                      href={p.demo}
                      product={p.title}
                      placement="work-featured"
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
                      placement="work-featured"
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
                      placement="work-featured"
                      target="code"
                      className={btnOutlineLight}
                    >
                      View on GitHub ↗
                    </TrackedLink>
                  )}
                </Step>
              </Sequence>

              <Sequence>
                <ProjectFrame
                  src={p.screen!.src}
                  alt={p.screen!.alt}
                  url={p.screen!.url}
                  note={p.screen!.note}
                  sizes="(min-width: 1024px) 560px, 100vw"
                  i={2}
                />
              </Sequence>
            </div>
          </section>
        ))}
      </div>

      {/* ── Everything else ───────────────────────────────── */}
      <section data-bg={CREAM} className="py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <SectionHead lines={["More", "projects"]} className="" />
            <SmartLink
              href={GITHUB_URL}
              className="text-sm font-semibold text-charcoal transition-colors hover:text-primary"
            >
              All repositories on GitHub ↗
            </SmartLink>
          </div>

          {/* One sequence per card: phones reveal each on arrival, and two-column rows stay in step. */}
          <div className="grid gap-6 md:grid-cols-2">
            {others.map((project, n) => (
              <Sequence key={project.title} className="h-full">
                <Step i={n % 2} className="h-full">
                  <div
                    className={`flex h-full flex-col border border-charcoal/10 bg-white p-8 ${cardLift} ${projectCard}`}
                  >
                    <span className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-primary">
                      {project.category}
                    </span>
                    <h3 className={`mb-4 ${display} text-2xl text-charcoal`}>{project.title}</h3>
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
                          product={project.title}
                          placement="work-more"
                          target="demo"
                          href={project.demo}
                          className="group inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-charcoal transition-transform duration-300 hover:-translate-y-0.5"
                        >
                          Try it {arrow}
                        </TrackedLink>
                      )}
                      {project.post && (
                        <TrackedLink
                          product={project.title}
                          placement="work-more"
                          target="story"
                          href={project.post}
                          className="group inline-flex items-center gap-1.5 rounded-full bg-charcoal px-4 py-2 text-sm font-semibold text-white transition-transform duration-300 hover:-translate-y-0.5"
                        >
                          Read the story {arrow}
                        </TrackedLink>
                      )}
                      {project.link && (
                        <TrackedLink
                          product={project.title}
                          placement="work-more"
                          target="code"
                          href={project.link}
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

      <CtaBand
        lines={["Like what", "you see?"]}
        text="Open to junior and graduate software, backend and AI engineering roles."
      />
    </Chapters>
  );
}
