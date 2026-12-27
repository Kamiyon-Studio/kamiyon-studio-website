import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { servicesFallback } from "@/lib/cms/fallbacks/services";
import { mapService } from "@/lib/cms/mappers";
import type { Service } from "@/lib/cms/types";
import { ServiceDetail } from "./ServiceDetail";

const baseService: Service = {
  _type: "service",
  title: "Game Development",
  slug: { current: "game-development" },
  tagline: "Build immersive games that inspire, educate, and entertain.",
  summary:
    "We partner with studios, startups, organizations, and businesses to create engaging game experiences—from rapid prototypes to polished commercial titles. Whether it's entertainment, education, or gamified learning, we focus on delivering meaningful interactive experiences.",
  body: [
    {
      _type: "block",
      style: "normal",
      children: [{ _type: "span", text: "Body copy." }],
    },
  ],
  capabilities: [
    "Full-cycle game development",
    "Game prototyping",
    "Educational games",
  ],
  order: 1,
  isPlaceholder: false,
  seo: { title: "", description: "" },
};

describe("ServiceDetail", () => {
  it("renders edited links, extra detail, capabilities and gallery tiles from Sanity", async () => {
    const service = mapService({
      ...baseService,
      primaryAction: { label: "Send an idea", href: "/contact#project" },
      secondaryAction: { label: "Unsafe", href: "//example.com" },
      showBody: true, workHeading: "Working together", capabilitiesHeading: "What we offer",
      galleryHeading: "Latest concepts", galleryIntro: "Pick a title.",
      gallery: [{
        title: "Garden", type: "Puzzle", description: "Plant your seeds.",
        image: { url: "/assets/service-samples/cloudpost.svg", alt: "A floating island" },
      }],
    })!;
    const { rerender } = render(<ServiceDetail service={service} />);
    expect(screen.getByText("Body copy.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Send an idea" })).toHaveAttribute("href", "/contact#project");
    expect(screen.getByRole("link", { name: "All services" })).toHaveAttribute("href", "/services");
    expect(screen.getByRole("list", { name: "What we offer" })).toHaveTextContent("Educational games");
    expect(screen.getByRole("region", { name: "Latest concepts" })).toHaveTextContent("Pick a title.");
    expect(screen.getByAltText("A floating island")).toHaveAttribute("src", expect.stringContaining("/assets/service-samples/cloudpost.svg"));
    await userEvent.setup().click(screen.getByRole("button", { name: "Garden" }));
    expect(screen.getByRole("tooltip")).toHaveTextContent("Plant your seeds.");
    rerender(<ServiceDetail service={{ ...service, showGallery: false }} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it.each(servicesFallback)("shows all $title capabilities before the six sample games", (service) => {
    render(<ServiceDetail service={service} />);
    const list = screen.getByRole("list", { name: "Capabilities" });
    const games = screen.getByRole("region", { name: "Sample games" });
    expect(within(list).getAllByRole("listitem").map((item) => item.textContent)).toEqual(service.capabilities);
    expect(list.compareDocumentPosition(games)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(within(games).getAllByRole("button")).toHaveLength(6);
    expect(within(games).getByText(/fictional game concept/)).toBeInTheDocument();
    expect(within(games).queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
  });

  it("keeps the service introduction brief even when a longer body is available", () => {
    render(<ServiceDetail service={baseService} />);

    expect(screen.getByRole("heading", { level: 1, name: baseService.title })).toBeInTheDocument();
    expect(screen.getByText(baseService.tagline)).toBeInTheDocument();
    expect(screen.getByText(baseService.summary)).toBeInTheDocument();
    expect(screen.queryByText("Body copy.")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start a project" })).toHaveAttribute("href", "/contact");
  });

  it("omits empty capabilities", () => {
    render(<ServiceDetail service={{ ...baseService, capabilities: [] }} />);
    expect(screen.queryByText("Capabilities")).not.toBeInTheDocument();
  });

  it("keeps details visible when moving from a sample to its text, then dismisses on exit", async () => {
    const user = userEvent.setup();
    render(<ServiceDetail service={baseService} />);
    const game = screen.getByRole("button", { name: "Cloudpost" });
    await user.hover(game);
    const details = screen.getByRole("tooltip");
    expect(details).toHaveTextContent("Flying adventure");
    expect(details).toHaveTextContent(/fox courier/);
    // user-event leaves relatedTarget empty on pointerout, even for siblings.
    fireEvent.pointerOut(game, { pointerType: "mouse", relatedTarget: details });
    expect(game).toHaveAttribute("aria-expanded", "true");
    fireEvent.pointerOut(details, { pointerType: "mouse", relatedTarget: document.body });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("supports keyboard selection and Escape while keeping focus on the same sample", async () => {
    const user = userEvent.setup();
    render(<ServiceDetail service={baseService} />);
    screen.getByRole("list").focus();
    await user.tab();
    const first = screen.getByRole("button", { name: "Cloudpost" });
    expect(first).toHaveFocus();
    expect(first).toHaveAccessibleDescription(/fox courier/);
    expect(first).toHaveAttribute("aria-expanded", "true");
    await user.tab();
    expect(screen.getByRole("tooltip")).toHaveTextContent("Lunar Lullaby");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lunar Lullaby" })).toHaveFocus();
  });

  it("opens, switches, toggles and dismisses samples by touch", async () => {
    const user = userEvent.setup();
    render(<ServiceDetail service={baseService} />);
    const [first, second] = screen.getAllByRole("button");
    const tap = (target: HTMLElement) => user.pointer({ keys: "[TouchA]", target });
    fireEvent.pointerEnter(first, { pointerType: "touch" });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    await tap(first);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Cloudpost");
    await tap(second);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Lunar Lullaby");
    await tap(second);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    await tap(first);
    await tap(document.body);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("keeps the title and details usable if a sample image fails", async () => {
    const user = userEvent.setup();
    render(<ServiceDetail service={baseService} />);
    const game = screen.getByRole("button", { name: "Cloudpost" });
    const image = within(game).getByAltText("");
    fireEvent.error(image);
    expect(image).not.toBeVisible();
    expect(within(game).getByText("Cloudpost")).toBeVisible();
    await user.click(game);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Cloudpost");
  });

  it("does not show obsolete category or outcomes chrome", () => {
    render(<ServiceDetail service={baseService} />);

    expect(screen.queryByText(/interactive experience development/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/what you gain/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/related industries/i)).not.toBeInTheDocument();
  });

  it("shows a Placeholder service badge only when isPlaceholder is true", () => {
    render(<ServiceDetail service={{ ...baseService, isPlaceholder: true }} />);

    expect(screen.getByText("Placeholder service")).toBeInTheDocument();
  });
});
