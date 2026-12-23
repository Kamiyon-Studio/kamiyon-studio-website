import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { ContactPage } from "@/lib/cms/types";
import { INTERIM_CONTACT_FORM_URL } from "@/lib/contact/channels";
import { ContactHero } from "./ContactHero";

const baseContactPage: ContactPage = {
  _type: "contactPage",
  headline: "Let's talk",
  intro: "Tell us about your project.",
  channels: [{ type: "email", label: "Email", value: "studio@example.com" }],
  faq: [],
  seo: { title: "", description: "" },
};

describe("ContactHero", () => {
  it("leads with contact channels, the studio intro and a link to the privacy notice", () => {
    render(<ContactHero contactPage={baseContactPage} />);

    expect(screen.getByRole("heading", { level: 1, name: "Ways to reach us" })).toBeInTheDocument();
    expect(screen.getByText(baseContactPage.intro)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /studio@example.com/ })).toHaveAttribute("href", "mailto:studio@example.com");
    expect(screen.getByRole("link", { name: /how your contact information is handled/i })).toHaveAttribute("href", "/privacy");
  });

  it("opens the studio Google Form separately even when no channels or FAQ are published", () => {
    render(<ContactHero contactPage={{ ...baseContactPage, channels: [] }} />);

    const send = screen.getByRole("link", { name: "Send a message" });
    expect(send).toHaveAttribute("href", INTERIM_CONTACT_FORM_URL);
    expect(send).toHaveAttribute("target", "_blank");
    expect(send).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.queryByRole("list", { name: "Contact channels" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "FAQ" })).not.toBeInTheDocument();
  });

  it("includes the FAQ quick link only when FAQ content exists", () => {
    render(
      <ContactHero
        contactPage={{
          ...baseContactPage,
          faq: [{ question: "Q?", answer: "A." }],
        }}
      />
    );

    expect(screen.getByRole("link", { name: "FAQ" })).toHaveAttribute("href", "#faq");
  });
});
