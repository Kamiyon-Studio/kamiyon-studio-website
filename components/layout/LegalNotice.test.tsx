import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { safeSanityFetch } from "@/lib/cms/fetch";
import { getLegalPage } from "@/lib/cms/legal-page";
import { PUBLIC_EMAIL } from "@/lib/contact/channels";
import { INQUIRY_RETENTION_MONTHS } from "@/lib/contact/retention";
import { LegalNotice } from "./LegalNotice";

vi.mock("@/lib/cms/fetch", () => ({ safeSanityFetch: vi.fn() }));

describe("legal notices", () => {
  it("retains the current privacy text, email address, retention period and external link", async () => {
    vi.mocked(safeSanityFetch).mockResolvedValueOnce(null);
    render(<LegalNotice page={await getLegalPage("privacyPage")} privacy />);
    expect(screen.getByRole("heading", { level: 1, name: "Website privacy notice" })).toBeVisible();
    expect(screen.getByText("28 December 2026")).toHaveAttribute("datetime", "2026-12-28");
    expect(screen.getByRole("heading", { name: "Newsletter signup" })).toBeVisible();
    expect(screen.getByRole("article")).toHaveTextContent(`up to ${INQUIRY_RETENTION_MONTHS} months`);
    const email = screen.getByRole("link", { name: PUBLIC_EMAIL });
    expect(email).toHaveAttribute("href", `mailto:${PUBLIC_EMAIL}`);
    expect(email).not.toHaveAttribute("target");
    const commission = screen.getByRole("link", { name: "National Privacy Commission" });
    expect(commission).toHaveAttribute("target", "_blank");
    expect(commission).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("keeps the signup disclosure alongside published privacy content and honors newer edits", async () => {
    vi.mocked(safeSanityFetch).mockResolvedValueOnce({
      updated: "2027-01-10",
      body: [{ _type: "block", children: [{ _type: "span", text: "Published notice." }] }],
    });
    render(<LegalNotice page={await getLegalPage("privacyPage")} privacy />);
    expect(screen.getByText("Published notice.")).toBeVisible();
    expect(screen.getByText("10 January 2027")).toBeVisible();
    expect(screen.getByRole("article")).toHaveTextContent("We use Kit");
  });

  it("keeps the internal privacy link in this tab on the terms page", async () => {
    vi.mocked(safeSanityFetch).mockResolvedValueOnce(null);
    render(<LegalNotice page={await getLegalPage("termsPage")} />);
    const privacy = screen.getByRole("link", { name: "privacy notice" });
    expect(privacy).toHaveAttribute("href", "/privacy");
    expect(privacy).not.toHaveAttribute("target");
    expect(screen.getByText("14 December 2026")).toHaveAttribute("datetime", "2026-12-14");
    expect(screen.queryByRole("heading", { name: "Newsletter signup" })).not.toBeInTheDocument();
  });

  it("loads the exact singleton and renders its preview, body, heading and date", async () => {
    vi.mocked(safeSanityFetch).mockResolvedValueOnce({
      title: "Our", accent: "updated terms", updated: "2027-01-10",
      body: [
        { _type: "block", style: "h2", children: [{ _type: "span", text: "Permissions" }] },
        { _type: "block", children: [{ _type: "span", text: "Contact us." }] },
      ],
      seo: { title: "Revised terms", description: "Site rules", noIndex: true },
    });
    const page = await getLegalPage("termsPage");
    expect(safeSanityFetch).toHaveBeenLastCalledWith(
      expect.stringContaining("_id == $type"), { type: "termsPage" }, { tags: ["sanity", "termsPage"] },
    );
    expect(page.seo).toMatchObject({ title: "Revised terms", description: "Site rules", noIndex: true });
    render(<LegalNotice page={page} />);
    expect(screen.getByRole("heading", { level: 1, name: "Our updated terms" })).toBeVisible();
    expect(screen.getByRole("heading", { level: 2, name: "Permissions" })).toBeVisible();
    expect(screen.getByText("10 January 2027")).toHaveAttribute("datetime", "2027-01-10");
    expect(screen.getByText("Contact us.")).toBeVisible();
    expect(screen.queryByText("Sharing our work")).not.toBeInTheDocument();
  });
});
