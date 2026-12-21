import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PARTNER_PLACEHOLDERS } from "@/lib/home/partner-placeholders";
import { PartnersMarquee } from "./PartnersMarquee";

describe("PARTNER_PLACEHOLDERS", () => {
  it("defines 6–8 static placeholder slots with honest labels", () => {
    expect(PARTNER_PLACEHOLDERS.length).toBeGreaterThanOrEqual(6);
    expect(PARTNER_PLACEHOLDERS.length).toBeLessThanOrEqual(8);
    expect(PARTNER_PLACEHOLDERS.every((slot) => slot.label === "Partner placeholder")).toBe(
      true
    );
    expect(new Set(PARTNER_PLACEHOLDERS.map((slot) => slot.id)).size).toBe(
      PARTNER_PLACEHOLDERS.length
    );
  });
});

describe("PartnersMarquee", () => {
  it("renders each partner placeholder slot in the continuous logo marquee", () => {
    render(<PartnersMarquee />);

    expect(screen.getAllByText("Partner placeholder")).toHaveLength(
      PARTNER_PLACEHOLDERS.length,
    );
  });

  it("renders partner logos as standard marquee-sized desaturated images without links", () => {
    render(
      <PartnersMarquee
        partners={[
          {
            id: "acme",
            label: "Acme",
            logoUrl: "https://media.kamiyonstudio.com/partners/acme.png",
            logoAlt: "Acme logo",
          },
        ]}
      />,
    );

    const images = screen.getAllByRole("img", { name: "Acme logo" });
    expect(images.length).toBeGreaterThanOrEqual(1);
    expect(images[0]?.getAttribute("src")).toContain(
      encodeURIComponent("https://media.kamiyonstudio.com/partners/acme.png"),
    );
    expect(images[0]?.className).toMatch(/grayscale/);
    expect(images[0]?.className).toMatch(/group-hover\/logo:grayscale-0/);
    expect(images[0]?.className).toMatch(/\bh-8\b/);
    expect(images[0]?.className).toMatch(/\bmd:h-9\b/);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByText("Acme")).not.toBeInTheDocument();
  });

  it("uses light-surface artwork only for the original white uploads and honors replacements", () => {
    const base = "https://media-staging.kamiyonstudio.com/uploads/2026/07/";
    const partners = [
      { id: "devcon", label: "DEVCON Laguna", logoUrl: base + "d5782ac9-8a35-4c47-a74c-46a4079dc6fa-devcon-laguna-white.png" },
      { id: "avax", label: "Avalanche team1 Philippines", logoUrl: base + "55df50c8-0bdc-4786-af50-1789c1195584-avax-t1-logo.png" },
    ];
    const { rerender } = render(<PartnersMarquee partners={partners} />);
    const sources = () => screen.getAllByRole("img").map(img => decodeURIComponent(img.getAttribute("src")!));
    expect(sources()).toEqual([
      expect.stringContaining("/assets/partners/devcon-laguna-black.png"),
      expect.stringContaining("/assets/partners/avalanche-team1-ph-red.png"),
    ]);
    rerender(<PartnersMarquee partners={[{ ...partners[0], logoUrl: base + "new-devcon-laguna-white.png" }]} />);
    expect(sources()[0]).toContain(base + "new-devcon-laguna-white.png");
  });

  it("renders an optional Trusted by heading when provided", () => {
    render(<PartnersMarquee eyebrow="Trusted by" />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Trusted by" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Trusted by" })).toBeInTheDocument();
  });

  it("renders an optional Clients heading when provided", () => {
    render(<PartnersMarquee eyebrow="Clients" />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Clients" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Clients" })).toBeInTheDocument();
  });

  it("omits the heading when not provided", () => {
    render(<PartnersMarquee />);

    expect(screen.queryByText("Trusted by")).not.toBeInTheDocument();
    expect(screen.queryByText("Clients")).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Partner logos" })).toBeInTheDocument();
  });

  it("gives the studio partner row one keyboard stop and a handwritten heading", () => {
    render(<PartnersMarquee eyebrow="Studio partners" />);

    const section = screen.getByRole("region", { name: "Studio partners" });
    expect(section).toHaveAttribute("tabindex", "0");
    expect(section.querySelector("button, [tabindex]")).toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Studio partners." })).toBeVisible();
    expect(screen.getByText("partners.")).toHaveClass("hand");
    expect(screen.getByTestId("partners-marquee-track")).toBeInTheDocument();
    expect(screen.getByTestId("logo-marquee")).toHaveClass("studio-marquee");
  });

  it("keeps the heading padded and the track full width", () => {
    render(<PartnersMarquee eyebrow="Clients" />);

    const section = screen.getByRole("region", { name: "Clients" });
    const container = section.firstElementChild;
    expect(container?.className).toMatch(/\bpx-4\b/);
    expect(container?.className).toMatch(/\bsm:px-6\b/);
    expect(container?.className).toMatch(/\blg:px-8\b/);

    expect(screen.getByTestId("partners-marquee-track").parentElement).toBe(section);
  });

  it("defaults to section layout: secondary background, homepage padding, dark nav theme", () => {
    render(<PartnersMarquee />);

    const section = screen.getByRole("region", { name: "Partner logos" });
    expect(section.id).toBe("home-partners");
    expect(section.getAttribute("data-nav-theme")).toBe("dark");
    expect(section.className).toMatch(/bg-\[var\(--bg-secondary\)\]/);
    expect(section.className).toMatch(/py-16/);
    expect(section.className).toMatch(/md:py-24/);
  });

  it("band layout uses compact dark band without secondary background or large padding", () => {
    render(<PartnersMarquee layout="band" />);

    const section = screen.getByRole("region", { name: "Partner logos" });
    expect(section.id).toBe("home-partners");
    expect(section.getAttribute("data-nav-theme")).toBe("dark");
    expect(section.className).not.toMatch(/bg-\[var\(--bg-secondary\)\]/);
    expect(section.className).not.toMatch(/py-12/);
    expect(section.className).not.toMatch(/md:py-16/);
  });

  it("band layout renders Trusted by as an h3 when eyebrow is passed", () => {
    render(<PartnersMarquee layout="band" tone="onDark" eyebrow="Trusted by" />);

    const heading = screen.getByRole("heading", { level: 3, name: "Trusted by" });
    expect(heading).toBeInTheDocument();
    expect(heading.className).toMatch(/text-sakura-ink/);
    expect(heading.className).toMatch(/uppercase/);
    expect(screen.getByRole("region", { name: "Trusted by" })).toBeInTheDocument();
  });

  it("keeps partner logos without invert overlay while using grayscale idle treatment", () => {
    render(
      <PartnersMarquee
        tone="onDark"
        partners={[
          {
            id: "acme",
            label: "Acme",
            logoUrl: "https://media.kamiyonstudio.com/partners/acme.png",
            logoAlt: "Acme logo",
          },
        ]}
      />,
    );

    const image = screen.getAllByRole("img", { name: "Acme logo" })[0];
    const toneClasses = [image?.className ?? "", image?.parentElement?.className ?? ""].join(
      " ",
    );
    expect(toneClasses).not.toMatch(/invert|brightness/);
    expect(image?.className).toMatch(/grayscale/);
    expect(image?.className).toMatch(/group-hover\/logo:grayscale-0/);
  });
});
