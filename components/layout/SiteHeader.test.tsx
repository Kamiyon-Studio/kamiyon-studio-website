import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SiteHeader } from "./SiteHeader";
import { testShellProps } from "./test-shell-props";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

describe("SiteHeader", () => {
  it("shows edited desktop links, button and logo without changing the expanded menu", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <SiteHeader
        {...testShellProps}
        headerLinks={[{ label: "Play online", href: "https://example.com/games" }]}
        headerCta={{ label: "Hire us", href: "/contact" }}
        logoSrc="/assets/new.png"
      />,
    );
    expect(container.querySelector(".nav-logo-row img")).toHaveAttribute("src", "/assets/new.png");
    const external = screen.getByRole("link", { name: "Play online" });
    expect(external).toHaveAttribute("target", "_blank");
    expect(external).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByRole("link", { name: "Hire us" })).not.toHaveAttribute("target");
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("link", { name: "Games" })).toHaveAttribute("href", "/games");
  });

  it("renders the logo and a primary nav landmark", () => {
    render(
      <SiteHeader
        navItems={testShellProps.navItems}
        contactCta={testShellProps.contactCta}
        siteName={testShellProps.siteName}
        socialLinks={testShellProps.socialLinks}
      />,
    );

    expect(
      screen.getByRole("link", { name: "Kamiyon Studio — Home" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
  });

  it("renders the menu toggle collapsed by default", () => {
    render(
      <SiteHeader
        navItems={testShellProps.navItems}
        contactCta={testShellProps.contactCta}
        siteName={testShellProps.siteName}
        socialLinks={testShellProps.socialLinks}
      />,
    );

    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("opens the kinetic menu when the toggle is clicked", async () => {
    const user = userEvent.setup();
    render(
      <SiteHeader
        navItems={testShellProps.navItems}
        contactCta={testShellProps.contactCta}
        siteName={testShellProps.siteName}
        socialLinks={testShellProps.socialLinks}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Open menu" }));

    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByRole("navigation", { name: "Site sections" })).toBeInTheDocument();
  });

  it("closes the menu on Escape", async () => {
    const user = userEvent.setup();
    render(
      <SiteHeader
        navItems={testShellProps.navItems}
        contactCta={testShellProps.contactCta}
        siteName={testShellProps.siteName}
        socialLinks={testShellProps.socialLinks}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("button", { name: "Close menu" })).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(screen.getByRole("button", { name: "Open menu" })).toBeInTheDocument();
  });

  it("renders all primary routes inside the open menu", async () => {
    const user = userEvent.setup();
    render(
      <SiteHeader
        navItems={testShellProps.navItems}
        contactCta={testShellProps.contactCta}
        siteName={testShellProps.siteName}
        socialLinks={testShellProps.socialLinks}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Open menu" }));

    const nav = screen.getByRole("navigation", { name: "Site sections" });
    for (const label of [
      "Home",
      "About",
      "Services",
      "Portfolio",
      "Blog",
      "Contact",
    ]) {
      expect(within(nav).getByRole("link", { name: label })).toBeInTheDocument();
    }
  });

  it("reveals the contact CTA when the menu is open", async () => {
    const user = userEvent.setup();
    render(
      <SiteHeader
        navItems={testShellProps.navItems}
        contactCta={testShellProps.contactCta}
        siteName={testShellProps.siteName}
        socialLinks={testShellProps.socialLinks}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Open menu" }));

    expect(
      screen.getByRole("link", { name: testShellProps.contactCta.label }),
    ).toHaveAttribute("href", testShellProps.contactCta.href);
  });
});
