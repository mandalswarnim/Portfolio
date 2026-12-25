import { describe, expect, it } from "vitest";
import { getAllPosts, getPostBySlug, renderPost } from "@/lib/blog";
import { projects } from "@/lib/projects";
import { publicFileExists } from "./public-file";

const html = (markdown: string) =>
  renderPost(markdown)
    .map((block) => (block.kind === "html" ? block.html : ""))
    .join("");

describe("renderPost", () => {
  it("turns Obsidian links and images into site ones", () => {
    expect(html("[[some-post]]")).toContain('<a href="/blog/some-post">some-post</a>');
    expect(html("[[some-post|Read this]]")).toContain('<a href="/blog/some-post">Read this</a>');
    expect(html("![[Pasted image 1.png]]")).toContain('src="/blog/Pasted%20image%201.png"');
  });

  it("leaves fenced code alone", () => {
    const embed = "::youtube{id=abc poster=/p.jpg}";
    const blocks = renderPost(`\`\`\`\n[[some-post]]\n${embed}\n\`\`\``);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toMatchObject({ kind: "html", html: expect.stringContaining(`[[some-post]]\n${embed}`) });
  });

  it("splits a YouTube line out of the surrounding text", () => {
    const blocks = renderPost('Before\n\n::youtube{id=abc start=10 end=20 poster=/p.jpg title="My clip"}\n\nAfter');
    expect(blocks).toEqual([
      { kind: "html", html: expect.stringContaining("Before") },
      { kind: "youtube", id: "abc", title: "My clip", poster: "/p.jpg", start: 10, end: 20 },
      { kind: "html", html: expect.stringContaining("After") },
    ]);
  });

  it("keeps an embed without a poster as text", () => {
    expect(renderPost("::youtube{id=abc}")).toEqual([
      { kind: "html", html: expect.stringContaining("::youtube{id=abc}") },
    ]);
  });

  it("strips scripts, event handlers and javascript: links", () => {
    const out = html(
      'Hi <script>alert(1)</script>\n\n<img src="/x.jpg" onerror="alert(2)">\n\n[click](javascript:alert(3))',
    );
    expect(out).toContain("Hi");
    expect(out).not.toMatch(/<script|onerror|javascript:/i);
  });

  it("gives local images their real size and lazy-loads all of them", () => {
    const jpg = html("![](/blog/merry-shipmas-london/pitch.jpg)");
    expect(jpg).toContain('width="1600" height="900"');
    expect(jpg).toContain('loading="lazy"');
    expect(html("![](/icon-192.png)")).toContain('width="192" height="192"');

    for (const src of ["/blog/missing.jpg", "https://example.com/x.jpg"]) {
      const out = html(`![](${src})`);
      expect(out).toContain('loading="lazy"');
      expect(out).not.toContain("width=");
    }
  });
});

describe("published posts", () => {
  const posts = getAllPosts();

  it("are listed newest first and found by slug", () => {
    expect(posts.length).toBeGreaterThan(0);
    const dates = posts.map((post) => post.date);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(getPostBySlug(posts[0].slug)).toBe(posts[0]);
    expect(getPostBySlug("no-such-post")).toBeUndefined();
  });

  it.each(posts.map((post) => [post.slug, post] as const))("%s is complete", (slug, post) => {
    // lib/blog.ts falls back to the slug and "Uncategorised" when these are missing.
    expect(post.title).not.toBe(slug);
    expect(post.category).not.toBe("Uncategorised");
    expect(post.excerpt).not.toBe("");
    expect(post.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(new Date(post.date).getTime()).not.toBeNaN();

    if (post.project) expect(projects.map((p) => p.title)).toContain(post.project);
    if (post.cover) expect(post.coverAlt).not.toBe("");

    const images = post.cover ? [post.cover] : [];
    for (const block of renderPost(post.content)) {
      if (block.kind === "youtube") {
        images.push(block.poster);
        continue;
      }
      expect(block.html).not.toContain("::youtube"); // an embed line that failed to parse
      for (const [, src] of block.html.matchAll(/<img src="(\/[^"]+)"/g)) images.push(src);
      for (const [, linked] of block.html.matchAll(/href="\/blog\/([^"#]+)"/g)) {
        expect(getPostBySlug(decodeURI(linked)), `link to ${linked}`).toBeDefined();
      }
    }
    expect(images.filter((src) => !publicFileExists(src))).toEqual([]);
  });
});
