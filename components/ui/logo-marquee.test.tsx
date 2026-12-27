import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LogoMarquee, type LogoMarqueeItem } from "./logo-marquee";

const logos: LogoMarqueeItem[] = [
  {
    id: "acme",
    src: "https://media.kamiyonstudio.com/partners/acme.png",
    alt: "Acme logo",
    label: "Acme",
  },
  {
    id: "placeholder",
    src: null,
    alt: "Partner placeholder",
    label: "Partner placeholder",
  },
];

describe("LogoMarquee", () => {
  it("renders nothing when logos is empty", () => {
    const { container } = render(<LogoMarquee logos={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders partner logo images and label fallbacks without links", () => {
    render(<LogoMarquee logos={logos} />);

    expect(screen.getByTestId("logo-marquee")).toBeInTheDocument();
    expect(screen.getAllByRole("list", { hidden: true })).toHaveLength(1);
    const image = screen.getByRole("img", { name: "Acme logo" });
    expect(image.getAttribute("src")).toContain(
      encodeURIComponent("https://media.kamiyonstudio.com/partners/acme.png"),
    );
    expect(screen.getByText("Partner placeholder")).toBeVisible();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("desaturates logos by default and restores color only on that logo hover", () => {
    render(<LogoMarquee logos={logos} />);

    const image = screen.getAllByRole("img", { name: "Acme logo" })[0];
    expect(image?.className).toMatch(/grayscale/);
    expect(image?.className).toMatch(/group-hover\/logo:grayscale-0/);
    // Unnamed group-hover would colorize every logo when the track is hovered.
    expect(image?.className).not.toMatch(/\bgroup-hover:grayscale-0\b/);
  });

  it("loops with a duplicate list that is hidden from assistive technology", () => {
    const partners = Array.from({ length: 5 }, (_, index) => ({
      ...logos[0], id: String(index), alt: `Partner ${index}`,
    }));
    render(<LogoMarquee logos={partners} speed={35} />);

    const marquee = screen.getByTestId("logo-marquee");
    expect(marquee.style.getPropertyValue("--duration")).toBe("35s");
    const [list, copy] = screen.getAllByRole("list", { hidden: true });
    expect(screen.getByRole("list")).toBe(list);
    expect(screen.getAllByRole("listitem")).toHaveLength(partners.length);
    expect(copy).toHaveAttribute("aria-hidden", "true");
    expect(copy.innerHTML).toBe(list.innerHTML);
    expect(marquee.querySelector("button, [tabindex]")).toBeNull();
  });

  it("accepts custom logo image size classes", () => {
    render(
      <LogoMarquee logos={logos} logoImageClassName="h-8 md:h-9" />,
    );

    const image = screen.getAllByRole("img", { name: "Acme logo" })[0];
    expect(image?.className).toMatch(/\bh-8\b/);
    expect(image?.className).toMatch(/\bmd:h-9\b/);
  });

  it("falls back to the label for disallowed image hosts", () => {
    render(<LogoMarquee logos={[{ ...logos[0], src: "https://example.org/logo.png" }]} />);
    expect(screen.getByText("Acme")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
