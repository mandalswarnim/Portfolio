import { describe, expect, it } from "vitest";
import { getPostBySlug } from "@/lib/blog";
import { withUtm } from "@/lib/links";
import { homeProjects, projects } from "@/lib/projects";
import { stickers } from "@/lib/stickers";
import { publicFileExists } from "./public-file";

describe("projects", () => {
  it("have unique titles", () => {
    expect(new Set(projects.map((p) => p.title)).size).toBe(projects.length);
  });

  it("point at screenshots and blog posts that exist", () => {
    for (const { title, screen, post } of projects) {
      if (screen) expect(publicFileExists(screen.src), `${title}: ${screen.src}`).toBe(true);
      if (post) expect(getPostBySlug(post.replace("/blog/", "")), `${title}: ${post}`).toBeDefined();
    }
  });

  it("appear on the homepage unless hidden, with the short wording and three tags at most", () => {
    const shown = projects.filter((p) => !p.homeHidden);
    expect(homeProjects.map((p) => p.title)).toEqual(shown.map((p) => p.title));
    expect(homeProjects.map((p) => p.desc)).toEqual(shown.map((p) => p.homeDesc ?? p.desc));
    expect(Math.max(...homeProjects.map((p) => p.tech.length))).toBeLessThanOrEqual(3);
  });
});

it("every sticker has a unique id and an image", () => {
  expect(new Set(stickers.map((s) => s.id)).size).toBe(stickers.length);
  expect(stickers.filter((s) => !publicFileExists(s.src))).toEqual([]);
});

describe("withUtm", () => {
  it("tags my own subdomains and keeps the rest of the URL", () => {
    const url = new URL(withUtm("https://staffscout.swarnimmandal.me/try?plan=team#top", "work"));
    expect(url.origin + url.pathname + url.hash).toBe("https://staffscout.swarnimmandal.me/try#top");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      plan: "team",
      utm_source: "swarnimmandal.me",
      utm_medium: "work",
      utm_campaign: "portfolio",
    });
  });

  it.each([
    "/uav",
    "https://swarnimmandal.me/work",
    "https://github.com/mandalswarnim",
    "https://notswarnimmandal.me/",
    "https://swarnimmandal.me.evil.test/",
  ])("leaves %s unchanged", (href) => {
    expect(withUtm(href, "work")).toBe(href);
  });
});
