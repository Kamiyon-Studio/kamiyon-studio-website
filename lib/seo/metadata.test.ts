import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { GET as getSocialImage } from "@/app/(frontend)/social-image/route";
import { buildPageMetadata } from "./metadata";

describe("buildPageMetadata", () => {
  it.each([
    "About Kamiyon Studio",
    "How We Made Eclipse at GGJ 2026 — Kamiyon Studio",
    "Kamiyon Studio | Game development in the Philippines",
  ])("keeps the existing studio name in '%s' without repeating it", (title) => {
    const metadata = buildPageMetadata({ title, description: "About us", path: "/about" });
    expect(metadata.title).toEqual({ absolute: title });
    expect(metadata.openGraph?.title).toBe(title);
  });

  it("builds title/description/canonical/OpenGraph/Twitter fields from route data", () => {
    const metadata = buildPageMetadata({
      title: "Services | Kamiyon Studio",
      description: "Our service categories.",
      path: "/services",
    });

    expect(metadata.title).toEqual({ absolute: "Services | Kamiyon Studio" });
    expect(metadata.description).toBe("Our service categories.");
    expect(metadata.alternates).toEqual({
      canonical: "/services",
      types: { "application/rss+xml": "/feed.xml" },
    });
    expect(metadata.robots).toBeUndefined();
    expect(metadata.openGraph).toMatchObject({
      title: "Services | Kamiyon Studio",
      description: "Our service categories.",
      url: "/services",
      siteName: "Kamiyon Studio",
      type: "website",
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Services | Kamiyon Studio",
      description: "Our service categories.",
    });
  });

  it("describes the same branded PNG served by /social-image when CMS has none", async () => {
    const metadata = buildPageMetadata({
      title: "Home",
      description: "Home page.",
      path: "/",
    });

    const response = await getSocialImage();
    expect(response.headers.get("content-type")).toBe("image/png");
    const { format, width, height } = await sharp(await response.arrayBuffer()).metadata();
    expect({ format, width, height }).toEqual({ format: "png", width: 1200, height: 630 });
    expect(metadata.openGraph?.images).toEqual([{
      url: "/social-image",
      type: "image/png",
      width,
      height,
      alt: expect.stringContaining("Kami-chan"),
    }]);
    expect(metadata.twitter?.images).toEqual(metadata.openGraph?.images);
  });

  it("sets robots noindex when noIndex is true (e.g. the 404 page)", () => {
    const metadata = buildPageMetadata({
      title: "Page not found",
      description: "Not found.",
      path: "/this-does-not-exist",
      noIndex: true,
    });

    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it("resolves a CMS ogImage into the OpenGraph/Twitter image URLs when present", () => {
    const metadata = buildPageMetadata({
      title: "Case Study",
      description: "A case study.",
      path: "/portfolio/sample",
      ogImage: { url: "/api/media/file/og.png" },
    });

    expect(metadata.openGraph?.images).toEqual([
      { url: "/api/media/file/og.png" },
    ]);
    expect(metadata.twitter?.images).toEqual(["/api/media/file/og.png"]);
  });
});

it("brands an unbranded title once and identifies articles", () => {
  const metadata = buildPageMetadata({
    title: "A post",
    description: "News",
    path: "/blog/post",
    type: "article",
  });
  expect(metadata.title).toEqual({ absolute: "A post | Kamiyon Studio" });
  expect(metadata.openGraph).toMatchObject({
    type: "article",
    title: "A post | Kamiyon Studio",
  });
});
