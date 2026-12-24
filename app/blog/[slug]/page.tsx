import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { BLOG_ENABLED, getPostBySlug, getAllPosts, renderPost } from "@/lib/blog";
import YouTubeEmbed from "@/components/blog/YouTubeEmbed";
import Sequence from "@/components/animate-ui/editorial/Sequence";
import { Enter, Step } from "@/components/animate-ui/editorial/Step";
import TextReveal from "@/components/animations/TextReveal";
import Chapters from "@/components/home/Chapters";
import TrackedLink from "@/components/TrackedLink";
import { arrow, btnAccent, btnOutlineLight, CREAM, CtaBand, display, Eyebrow } from "@/components/PageSections";
import { projects } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

export async function generateStaticParams() {
  if (!BLOG_ENABLED) return [];
  const posts = getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_ENABLED ? getPostBySlug(slug) : undefined;
  if (!post) return { title: "Post Not Found", alternates: { canonical: null } };
  return {
    // Post titles are long; the " — Swarnim Mandal" suffix would push them past what search shows.
    title: { absolute: post.title },
    description: post.excerpt,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url: `/blog/${post.slug}`,
      siteName: "Swarnim Mandal",
      locale: "en_GB",
      publishedTime: post.date,
      ...(post.cover && { images: [{ url: post.cover, alt: post.coverAlt }] }),
    },
  };
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = BLOG_ENABLED ? getPostBySlug(slug) : undefined;
  if (!post) notFound();

  const date = new Date(post.date).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });
  const project = post.project ? projects.find((p) => p.title === post.project) : undefined;
  const url = `${SITE_URL}/blog/${post.slug}`;
  const author = { "@type": "Person", "@id": `${SITE_URL}/#person`, name: "Swarnim Mandal", url: SITE_URL };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.date,
    url,
    mainEntityOfPage: url,
    ...(post.cover && { image: `${SITE_URL}${post.cover}` }),
    articleSection: post.category,
    author,
    publisher: author,
  };

  return (
    <Chapters initial={CREAM}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <article data-bg={CREAM} className="pb-28 pt-12 md:pt-16">
        <div className="mx-auto max-w-3xl px-6">
          <Enter>
            <Link
              href="/blog"
              className="mb-12 inline-flex items-center gap-2 text-sm font-semibold text-muted transition-colors hover:text-charcoal"
            >
              ← All posts
            </Link>
            <Eyebrow>
              {post.category} · <time dateTime={post.date}>{date}</time> · {post.readTime}
            </Eyebrow>
          </Enter>

          <TextReveal
            delay={0.1}
            lines={[post.title]}
            className={`mb-8 ${display} text-3xl text-charcoal sm:text-5xl md:text-6xl`}
          />
          <Enter delay={0.25}>
            <p className="mb-14 text-lg leading-relaxed text-muted">{post.excerpt}</p>
          </Enter>

          <div className="prose prose-stone max-w-none prose-headings:font-display prose-headings:uppercase prose-headings:tracking-normal prose-h2:mt-14 prose-h2:text-2xl md:prose-h2:text-3xl prose-img:mx-auto prose-img:max-h-[80vh] prose-img:w-auto prose-img:rounded-2xl prose-img:border prose-img:border-charcoal/10 prose-img:shadow-[0_24px_48px_-28px_rgba(30,30,30,0.45)]">
            {renderPost(post.content).map((block, i) =>
              block.kind === "html" ? (
                <div key={i} dangerouslySetInnerHTML={{ __html: block.html }} />
              ) : (
                <YouTubeEmbed key={i} {...block} />
              ),
            )}
          </div>

          {project && (
            <Sequence>
              <Step as="aside" className="mt-16 rounded-[2rem] bg-charcoal p-8 text-white md:p-10">
                <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-white/50">
                  The project · {project.category}
                </p>
                <h2 className={`mb-4 ${display} text-3xl`}>{project.title}</h2>
                <p className="mb-8 leading-relaxed text-white/70">{project.homeDesc ?? project.desc}</p>
                <div className="flex flex-wrap gap-3">
                  {project.demo && (
                    <TrackedLink
                      href={project.demo}
                      product={project.title}
                      placement="blog-post"
                      target="demo"
                      className={btnAccent}
                    >
                      Try {project.title} {arrow}
                    </TrackedLink>
                  )}
                  {project.link && (
                    <TrackedLink
                      href={project.link}
                      product={project.title}
                      placement="blog-post"
                      target="code"
                      className={btnOutlineLight}
                    >
                      View on GitHub ↗
                    </TrackedLink>
                  )}
                </div>
              </Step>
            </Sequence>
          )}
        </div>
      </article>

      <CtaBand
        lines={["Enjoyed", "this?"]}
        text="Questions, ideas or a hack night I should know about? Get in touch."
      />
    </Chapters>
  );
}
