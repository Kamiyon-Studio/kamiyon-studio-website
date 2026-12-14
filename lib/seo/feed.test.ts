import { describe, expect, it } from "vitest";
import { portfolioItemsFallback, postsFallback } from "@/lib/cms/fallbacks";
import { renderFeed } from "./feed";

const post = {
  ...postsFallback[0],
  _id: "post-1",
  title: "Studio <news> & notes",
  slug: { current: "notes" },
  publishedAt: "2026-03-01T01:00:00Z",
  seo: { title: "News", description: "Read our update" },
};
const project = {
  ...portfolioItemsFallback[0],
  _id: "portfolio-1",
  slug: { current: "new-game" },
  title: "A new game",
  publishedAt: "2026-03-02T01:00:00Z",
  seo: { title: "New game", description: "Play the game" },
  isPlaceholder: false,
  shareOnSocial: true,
  socialCaption: "Try our demo & tell us what you think!",
};

function items(xml: string) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  expect(doc.querySelector("parsererror")).toBeNull();
  return [...doc.querySelectorAll("item")];
}

describe("studio feeds", () => {
  it("sorts public stories and projects, escaping text and keeping captions separate", () => {
    const feed = items(renderFeed([post, project]));
    expect(feed.map((item) => item.querySelector("title")?.textContent)).toEqual([project.title, post.title]);
    expect(feed[0].querySelector("description")?.textContent).toBe("Play the game");
    expect(feed[1].querySelector("link")?.textContent).toBe("https://kamiyonstudio.com/blog/notes");
  });

  it("deduplicates and keeps the identifier stable through edits", () => {
    const feed = items(renderFeed([project, project]));
    expect(feed).toHaveLength(1);
    expect(feed[0].textContent).not.toContain(project.socialCaption);
    expect(feed[0].querySelector("link")?.textContent).toBe("https://kamiyonstudio.com/portfolio/new-game");
    const edited = items(renderFeed([{ ...project, slug: { current: "renamed" } }]));
    const guid = feed[0].querySelector("guid")!;
    expect(guid.getAttribute("isPermaLink")).toBe("false");
    expect(guid.textContent).toBeTruthy();
    expect(edited[0].querySelector("guid")?.textContent).toBe(guid.textContent);
  });

  it("excludes drafts, revisions, hidden, placeholder, malformed and future content", () => {
    const invalid = [
      { ...project, _id: "drafts.new-game" },
      { ...project, _id: "versions.release.new-game" },
      { ...project, isPlaceholder: true },
      { ...project, seo: { ...project.seo, noIndex: true } },
      { ...project, publishedAt: "2099-01-01T00:00:00Z" },
      { ...project, publishedAt: "invalid" },
      { ...project, slug: { current: "../contact" } },
    ];
    expect(items(renderFeed(invalid))).toHaveLength(0);
  });
});
