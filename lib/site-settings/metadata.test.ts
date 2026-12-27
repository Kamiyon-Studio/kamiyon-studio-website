import { describe, expect, it, vi } from "vitest";

import { buildSitePageMetadata } from "./metadata";

vi.mock("@/lib/cms/site-settings-content", () => ({
  getSiteSettingsContent: async () => ({
    siteName: "Garden Studio",
    defaultSeo: {
      title: "Play",
      description: "Shared description",
      ogImage: { url: "/assets/preview.png" },
    },
  }),
}));

describe("site preview defaults", () => {
  it("uses the shared name, description and safe image when a page has none", async () => {
    const meta = await buildSitePageMetadata({ path: "/games", ogImage: { url: "https://example.com/image" } });
    expect(meta.title).toEqual({ absolute: "Play | Garden Studio" });
    expect(meta.openGraph).toMatchObject({
      siteName: "Garden Studio", description: "Shared description", images: [{ url: "/assets/preview.png" }],
    });
  });

  it("keeps page-specific overrides", async () => {
    const meta = await buildSitePageMetadata({
      path: "/games", title: "Games", description: "Our games", noIndex: true,
      ogImage: { url: "/assets/games.png" },
    });
    expect(meta.title).toEqual({ absolute: "Games | Garden Studio" });
    expect(meta.description).toBe("Our games");
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.twitter?.images).toEqual(["/assets/games.png"]);
  });
});
