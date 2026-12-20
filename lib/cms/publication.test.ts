import { afterEach, describe, expect, it, vi } from "vitest";
import { mapPortfolio, mapPost } from "./mappers";
import { buildBlogSeedDocuments } from "@/scripts/sanity/seed/builders/blog";

const source = {
  title: "A team update",
  slug: { current: "team-update" },
  publishedAt: "2026-06-01T08:00:00Z",
};

describe("published CMS content", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("keeps legacy sample posts hidden until the editor replaces their text", () => {
    for (const seed of buildBlogSeedDocuments()) {
      expect(seed.isPlaceholder).toBe(true);
      const doc = { ...source, _id: seed._id, body: seed.body };
      expect(mapPost(doc)).toBeNull();
      expect(mapPost({ ...doc, body: [{ _type: "block", children: [{ _type: "span", text: "Our project is live." }] }] })).toMatchObject({ title: source.title });
    }
  });

  it("uses the original store addresses only for known projects without editor links", () => {
    const document = { ...source, _id: "portfolio-debug-log" };
    expect(mapPortfolio(document)?.externalLinks[0]).toMatchObject({
      url: "https://kamiyon-studio.itch.io/debuglog",
      label: "Play in browser",
    });
    expect(mapPortfolio({ ...document, externalLinks: [] })?.externalLinks).toEqual([]);
    const link = { kind: "store", url: "https://example.com/game", label: "Get game" };
    expect(mapPortfolio({ ...document, externalLinks: [link] })?.externalLinks).toMatchObject([link]);
    expect(mapPortfolio({ ...source, _id: "unrelated" })?.externalLinks).toEqual([]);
  });

  it("rejects unusable routes and explicitly marked sample documents", () => {
    vi.stubEnv("APP_ENV", "production");
    for (const doc of [
      { ...source, slug: { current: "../other" } },
      { ...source, isPlaceholder: true },
      { ...source, title: "  " },
    ]) {
      expect(mapPost(doc)).toBeNull();
      expect(mapPortfolio(doc)).toBeNull();
    }
  });
});
