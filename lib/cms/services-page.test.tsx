import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ServicesPage, { generateMetadata } from "@/app/(frontend)/services/page";
import { safeSanityFetch } from "./fetch";
import { getServicesPage, servicesPageQuery } from "./services-page";

vi.mock("./fetch", () => ({ safeSanityFetch: vi.fn() }));
vi.mock("./site-settings-content", () => ({
  getSiteSettingsContent: async () => ({ siteName: "Kamiyon Studio", defaultSeo: { title: "", description: "" } }),
}));
vi.mock("./queries", () => ({
  getServices: async () => [],
  getPortfolioItems: async () => ["first", "second"].map(slug => ({
    title: slug, slug: { current: slug }, projectType: "client-work", clientName: "Acme",
  })),
}));

describe("Services page", () => {
  it("renders edited content and the selected client project in the existing design", async () => {
    vi.mocked(safeSanityFetch).mockResolvedValue({
      title: "Studio services", intro: "Tell us about your idea.",
      primaryAction: { label: "Write to us", href: "/contact#email" },
      secondaryAction: { label: "Our process", href: "#process" },
      emptyMessage: "Ask about upcoming work.",
      processHeading: "Your next steps",
      steps: [{ _key: "first", title: "Begin.", description: "Set a date." }],
      briefAction: { label: "Inquire", href: "https://example.com/brief" },
      projectSlug: "second", creditPrefix: "Client",
      seo: { title: "Studio services", description: "Services for schools", noIndex: true },
    });
    render(await ServicesPage());
    expect(safeSanityFetch).toHaveBeenCalledWith(servicesPageQuery, {}, expect.objectContaining({
      tags: expect.arrayContaining(["servicesPage"]),
    }));
    expect(screen.getByRole("heading", { name: "Studio services" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Write to us" })).toHaveAttribute("href", "/contact#email");
    expect(screen.getByRole("link", { name: "Inquire" })).toHaveAttribute("href", "https://example.com/brief");
    expect(screen.getByText("Ask about upcoming work.")).toBeVisible();
    expect(screen.getByRole("listitem")).toHaveTextContent("Begin. Set a date.");
    expect(screen.getByRole("link", { name: "second" })).toHaveAttribute("href", "/portfolio/second");
    expect(screen.getByText("Client Acme")).toBeVisible();
    expect(await generateMetadata()).toMatchObject({ description: "Services for schools", robots: { index: false } });
  });

  it("only chooses a client automatically for the original page and rejects unsafe links", async () => {
    vi.mocked(safeSanityFetch).mockResolvedValue(null);
    const { rerender } = render(await ServicesPage());
    expect(screen.getByRole("link", { name: "first" })).toBeVisible();
    vi.mocked(safeSanityFetch).mockResolvedValue({ projectSlug: null, primaryAction: { label: "Bad", href: "javascript:alert(1)" } });
    rerender(await ServicesPage());
    expect(screen.queryByRole("figure")).toBeNull();
    expect((await getServicesPage()).primaryAction.href).toBe("/contact");
  });
});
