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
