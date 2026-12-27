import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ServicesHero } from "./ServicesHero";

describe("ServicesHero", () => {
  it("uses the paired heading in the services opening", () => {
    render(<ServicesHero />);

    const heading = screen.getByRole("heading", { level: 1, name: "Our services." });
    const hero = heading.closest("section");

    expect(hero).toHaveAttribute("id", "services-hero");
    expect(hero).toHaveAttribute("data-nav-theme", "dark");
    expect(hero).toHaveAttribute("aria-label", "Services");
    expect(hero).toHaveClass("studio-page-intro");
  });
});
