vi.mock("@/lib/cms/fetch",()=>({safeSanityFetch:vi.fn(async()=>null)}));
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { homePageFallback, portfolioItemsFallback } from "@/lib/cms/fallbacks";
import { getAwards, getHomePage, getPortfolioItems } from "@/lib/cms/queries";
import type { Award } from "@/lib/cms/types";

vi.mock("@/lib/cms/queries", () => ({
  getHomePage: vi.fn(),
  getAwards: vi.fn(async () => []),
  getServiceBySlug: vi.fn(async () => null), getServices: vi.fn(async () => []),
  getPortfolioItemBySlug: vi.fn(async () => null), getPortfolioItems: vi.fn(async () => []),
  getPostBySlug: vi.fn(async () => null), getPosts: vi.fn(async () => []),
}));
vi.mock("@/components/sections/HeroBrand", () => ({ HeroBrand: () => null }));
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("NOT_FOUND"); }, usePathname: () => "/" }));
afterEach(() => vi.unstubAllEnvs());

describe("published detail content", () => {
  it("never resurrects known demo slugs in production", async () => {
    vi.stubEnv("APP_ENV", "production");
    const { default: Service } = await import("./services/[slug]/page");
    const { default: Portfolio } = await import("./portfolio/[slug]/page");
    const { default: Blog } = await import("./blog/[slug]/page");
    for (const [Page, slug] of [[Service, "game-development"], [Portfolio, "eclipse"], [Blog, "studio-notes-july-update"]] as const) {
      await expect(Page({ params: Promise.resolve({ slug }) })).rejects.toThrow("NOT_FOUND");
    }
  });
});

describe("Storybook selections", () => {
  it("retains the independent Chainy partnership when the editor clears featured projects", async () => {
    const { default: Home } = await import("./page");
    vi.mocked(getHomePage).mockResolvedValueOnce({ ...homePageFallback, portfolioItems: [] });
    render(await Home());
    const chapters = screen.getByRole("region", { name: "Games" });
    expect(chapters.querySelectorAll("article")).toHaveLength(1);
    expect(chapters.querySelector("h3")).toHaveTextContent("Chainy");
    expect(chapters.querySelector('a[href^="/portfolio/"]')).toBeNull();
    expect(screen.getByRole("link", { name: "See all games" })).toHaveAttribute("href", "/games");
  });

  it("keeps artwork, labels and links specific to the published record", async () => {
    const { default: Games } = await import("./games/page");
    const project = {
      ...portfolioItemsFallback[0], title: "New original", slug: { current: "new-original" },
      gallery: [], coverImage: undefined, externalLinks: [],
    };
    vi.mocked(getPortfolioItems).mockResolvedValueOnce([project]);
    render(await Games());
    const chapter = screen.getByRole("article", { name: "New original" });
    expect(chapter.querySelector("a")).toHaveAttribute("href", "/portfolio/new-original");
    expect(chapter).not.toHaveTextContent(/Eclipse|Concept art|Play in browser/);
  });
});

describe("homepage awards", () => {
  const legacy: Award = {
    _type: "award", id: "legacy", organization: "GameJam Plus 2025/2026", year: "2026",
    title: "Best Game - Philippines", label: "Honorable Mention", order: 3, isPlaceholder: false,
  };

  async function showAwards(awards: Award[]) {
    const { default: Home } = await import("./page");
    vi.mocked(getHomePage).mockResolvedValueOnce({
      ...homePageFallback, awards,
      portfolioItems: [{ ...portfolioItemsFallback[0], slug: { current: "vocabu-wildlife-edition" } }],
    });
    render(await Home());
  }

  it("respects an empty selection even when VOCABU is featured", async () => {
    await showAwards([]);
    expect(screen.queryByTestId("recognition-grid")).toBeNull();
  });

  it("keeps the verified legacy result without hiding other awards at the same event", async () => {
    await showAwards([
      legacy,
      { ...legacy, id: "old", title: "Continental Semi Finalist", label: "Finalist" },
      { ...legacy, id: "other", title: "Best Art" },
    ]);
    expect(screen.getByText("Best Game Philippines")).toBeVisible();
    expect(screen.getByText("Best Art")).toBeVisible();
    expect(screen.getByText("Continental Semi Finalist")).toBeVisible();
  });

  it("shows the two additional confirmed records and excludes empty award slots", async () => {
    const manila = { ...legacy, id: "d82e371a-ea6f-492e-bad3-d6e9c465fcf1", title: "Top 8",
      organization: "Game On! Game Jam Manila 2025", year: "2025", label: "Official Selection" };
    vi.mocked(getAwards).mockResolvedValueOnce([manila, { ...manila, id: "unselected", title: "Unselected" }]);
    await showAwards([
      { ...legacy, id: "50495945-8dbf-499c-be37-1f855124f54e", title: "Indie Game Star 2026",
        organization: "PGDX 2026", label: "Official Selection", isPlaceholder: true },
      { ...legacy, id: "slot", title: "Award slot", isPlaceholder: true },
    ]);
    expect(screen.getByText("Top 8")).toBeVisible();
    expect(screen.getByText("Indie Game Star 2026")).toBeVisible();
    expect(screen.queryByText(/Unselected|Placeholder|Award slot/)).toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("gives a corrected CMS entry with a separate year precedence over legacy copy", async () => {
    await showAwards([legacy, {
      ...legacy, id: "current", title: "Best Game Philippines", organization: "GameJamPlus", label: "Winner",
    }]);
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("Winner")).toBeVisible();
  });
});

it("keeps the editor's store label when a game uses its original build URL", async () => {
  const { default: Games } = await import("./games/page");
  const url = "https://kamiyon-studio.itch.io/eclipse";
  vi.mocked(getPortfolioItems).mockResolvedValueOnce([{
    ...portfolioItemsFallback[0],
    externalLinks: [{ kind: "store", label: "Try the new demo", url }],
  }]);
  render(await Games());
  expect(screen.getByRole("link", { name: /Try the new demo/ })).toHaveAttribute("href", url);
  expect(screen.getByText(/Browser prototype/)).toBeVisible();
});
