import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { AboutPage } from "@/lib/cms/types";

import { AboutHero } from "./AboutHero";

const baseAboutPage: AboutPage = {
  _type: "aboutPage",
  title: "About",
  storySections: [],
  timelineHeading: "Our journey",
  timelineSummary: "",
  timelineEntries: [],
  mission: "Create games and interactive experiences that educate and inspire.",
  vision: "A globally recognized multimedia company.",
  motto: "Create. Play. Inspire.",
  values: [],
  cultureSummary: "",
  seo: { title: "", description: "" },
};

describe("AboutHero", () => {
  it("uses editor headings, illustration and links, and omits the empty story link", () => {
    render(<AboutHero hasTeam aboutPage={{
      ...baseAboutPage,
      title: "Meet",
      titleAccent: "everyone.",
      heroImage: { url: "/assets/studio.webp", alt: "Studio portrait", caption: "This is us." },
      teamLabel: "Our people",
      teamHref: "/people",
      timelineHref: "//example.org",
    }} />);
    expect(screen.getByRole("heading", { name: "Meet everyone." })).toBeInTheDocument();
    expect(screen.getByAltText("Studio portrait")).toHaveAttribute("src", "/assets/studio.webp");
    expect(screen.getByText("This is us.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Our people" })).toHaveAttribute("href", "/people");
    expect(screen.getByRole("link", { name: "Timeline" })).toHaveAttribute("href", "#timeline");
    expect(screen.queryByRole("link", { name: "Our story" })).toBeNull();
  });

  it("renders the About title and CMS mission", () => {
    const { rerender } = render(<AboutHero aboutPage={baseAboutPage} hasTeam />);

    const heading = screen.getByRole("heading", { level: 1, name: "About us." });
    const hero = heading.closest("section");

    expect(hero).toHaveAttribute("data-nav-theme", "dark");
    expect(screen.getByText(baseAboutPage.mission)).toBeInTheDocument();
    expect(screen.queryByText(baseAboutPage.motto)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Our values" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Our team" })).toHaveAttribute("href", "#team");
    rerender(<AboutHero aboutPage={baseAboutPage} hasTeam={false} />);
    expect(screen.queryByRole("link", { name: "Our team" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Contact us" })).not.toBeInTheDocument();
  });
});
