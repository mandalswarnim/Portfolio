import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BLOG_ENABLED, getAllPosts } from "@/lib/blog";
import cards from "@/components/animate-ui/editorial/cards.module.css";
import Sequence from "@/components/animate-ui/editorial/Sequence";
import { Enter, Shot, Step, zoomHost } from "@/components/animate-ui/editorial/Step";
import Chapters from "@/components/home/Chapters";
import { arrow, btnOutlineDark, cardLift, CREAM, CtaBand, display, PageHero } from "@/components/PageSections";

export const metadata: Metadata = pageMeta(
  "Blog",
  "Build logs and stories from Swarnim Mandal: hack nights, side projects and what I learned making them.",
  "/blog",
);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "numeric" });

export default function Blog() {
  if (!BLOG_ENABLED) notFound();

  const posts = getAllPosts();

  return (
    <Chapters initial={CREAM}>
      <PageHero
        eyebrow={`Blog · ${posts.length} ${posts.length === 1 ? "post" : "posts"}`}
        lines={["Notes from", "the build"]}
        lead={
          <Enter as="span" delay={0.3} className="block">
            Stories from hack nights and side projects: what I made, what broke, and what I learned along the way.
          </Enter>
        }
      >
        <Enter delay={0.38} className="flex">
          <a href="/blog/feed.xml" className={btnOutlineDark}>
            RSS feed <span aria-hidden>↗</span>
          </a>
        </Enter>
      </PageHero>

      <section data-bg={CREAM} className="pb-28">
        <div className="mx-auto max-w-6xl px-6">
          {posts.length === 0 ? (
            <Enter delay={0.3}>
              <p className="py-20 text-center text-lg text-muted">No posts yet. Check back soon.</p>
            </Enter>
          ) : (
            /* Cards already on screen rise once as a group; the rest each play as they arrive. */
            <Enter kind="lift" delay={0.1} className="grid gap-8 md:grid-cols-2">
              {posts.map((post, i) => (
                <Sequence key={post.slug}>
                  <Step i={i % 2} className="h-full">
                    <Link
                      href={`/blog/${post.slug}`}
                      className={`group flex h-full flex-col overflow-hidden border border-charcoal/10 bg-white ${cardLift} ${cards.link} ${zoomHost}`}
                    >
                      {post.cover && (
                        <div className="relative aspect-[16/10] overflow-hidden border-b border-charcoal/10">
                          <Shot i={(i % 2) + 1}>
                            <Image
                              src={post.cover}
                              alt={post.coverAlt ?? ""}
                              fill
                              priority={i === 0}
                              sizes="(min-width: 768px) 560px, 100vw"
                              className="object-cover"
                            />
                          </Shot>
                        </div>
                      )}
                      <div className="flex flex-1 flex-col p-8">
                        <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-primary">
                          {post.category} · {formatDate(post.date)} · {post.readTime}
                        </p>
                        <h2 className={`mb-4 ${display} text-2xl text-charcoal md:text-3xl ${cards.title}`}>
                          {post.title}
                        </h2>
                        <p className="mb-6 flex-1 text-sm leading-relaxed text-muted">{post.excerpt}</p>
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-charcoal">
                          Read the story {arrow}
                        </span>
                      </div>
                    </Link>
                  </Step>
                </Sequence>
              ))}
            </Enter>
          )}
        </div>
      </section>

      <CtaBand
        lines={["Building", "something?"]}
        text="I like hack nights, odd sensors and shipping things in an evening. Say hello."
      />
    </Chapters>
  );
}
