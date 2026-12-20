import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SterlingGateKineticNavigation } from "./sterling-gate-kinetic-navigation";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

const navItems = [
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Contact", href: "/contact" },
] as const;

describe("SterlingGateKineticNavigation", () => {
  it("keeps the garden shortcuts and project action in the primary navigation", () => {
    render(<SterlingGateKineticNavigation navItems={navItems} siteName="Kamiyon Studio" />);
    const nav = within(screen.getByRole("navigation", { name: "Primary" }));
    for (const [label, href] of [
      ["Explore games", "/games"],
      ["Services", "/services"],
      ["Work", "/portfolio"],
      ["About", "/about"],
      ["Start a project", "/contact"],
    ]) {
      expect(nav.getByRole("link", { name: label })).toHaveAttribute("href", href);
    }
    expect(screen.queryByRole("navigation", { name: "Site sections" })).toBeNull();
    expect(nav.queryByRole("button", { name: /pause animations/i })).toBeNull();
  });

  it("only adds the solid header surface after scrolling", () => {
    const { container } = render(
      <SterlingGateKineticNavigation navItems={navItems} siteName="Kamiyon Studio" />,
    );
    const header = container.querySelector(".sterling-gate");
    expect(header).toHaveAttribute("data-scrolled", "false");
    Object.assign(window, { scrollY: 100 });
    fireEvent.scroll(window);
    expect(header).toHaveAttribute("data-scrolled", "true");
    Object.assign(window, { scrollY: 0 });
    fireEvent.scroll(window);
    expect(header).toHaveAttribute("data-scrolled", "false");
  });

  it("renders nav labels and hrefs from props when opened", async () => {
    const user = userEvent.setup();
    render(
      <SterlingGateKineticNavigation
        navItems={navItems}
        siteName="Kamiyon Studio"
        contactCta={{ label: "Get in touch", href: "/contact" }}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Open menu" }));

    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "href",
      "/about",
    );
    expect(screen.getByRole("link", { name: "Services" })).toHaveAttribute(
      "href",
      "/services",
    );
    expect(screen.getByRole("link", { name: "Get in touch" })).toHaveAttribute(
      "href",
      "/contact",
    );
  });

  it("contains focus and restores covered content when closed", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SterlingGateKineticNavigation
          navItems={navItems}
          siteName="Kamiyon Studio"
          contactCta={{ label: "Get in touch", href: "/contact" }}
        />
        <main>
          <a href="#form">Covered link</a>
        </main>
      </>,
    );
    const trigger = screen.getByRole("button", { name: "Open menu" });
    await user.click(trigger);
    expect(document.querySelector("main")!.hasAttribute("inert")).toBe(true);
    screen.getByRole("link", { name: "Get in touch" }).focus();
    await user.tab();
    expect(screen.getByRole("dialog")).toContainElement(
      document.activeElement as HTMLElement,
    );
    await user.keyboard("{Escape}");
    expect(document.querySelector("main")!.hasAttribute("inert")).not.toBe(true);
    expect(trigger).toHaveFocus();
  });
  it("closes on Escape", async () => {
    const user = userEvent.setup();
    render(
      <SterlingGateKineticNavigation
        navItems={navItems}
        siteName="Kamiyon Studio"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    await user.keyboard("{Escape}");

    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("resets Services dropdown when closed via Escape", async () => {
    const user = userEvent.setup();
    const itemsWithDropdown = [
      {
        label: "Services",
        href: "/services",
        children: [
          { label: "Game Development", href: "/services/game-development" },
        ],
      },
      { label: "Portfolio", href: "/portfolio" },
    ];

    render(
      <SterlingGateKineticNavigation
        navItems={itemsWithDropdown}
        siteName="Kamiyon Studio"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    await user.click(screen.getByRole("button", { name: "Expand Services" }));
    expect(
      screen.getByRole("button", { name: "Collapse Services" }),
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Open menu" }));

    expect(
      screen.getByRole("button", { name: "Expand Services" }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("link", { name: "Game Development" }),
    ).not.toBeInTheDocument();
  });

  it("keeps the home logo link available while the menu is open", async () => {
    const user = userEvent.setup();
    render(
      <SterlingGateKineticNavigation
        navItems={navItems}
        siteName="Kamiyon Studio"
        contactCta={{ label: "Get in touch", href: "/contact" }}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Open menu" }));

    const home = screen.getByRole("link", { name: "Kamiyon Studio — Home" });
    expect(home).toBeVisible();
    expect(home).toHaveAttribute("href", "/");
    expect(home).toHaveClass("nav-logo-row");
  });

  it("renders a three-line hamburger icon without Menu/Close text labels", () => {
    const { container } = render(
      <SterlingGateKineticNavigation
        navItems={navItems}
        siteName="Kamiyon Studio"
      />,
    );

    const lines = container.querySelectorAll(".nav-hamburger-line");
    expect(lines).toHaveLength(3);
    expect(screen.queryByText("Menu")).not.toBeInTheDocument();
    expect(screen.queryByText("Close")).not.toBeInTheDocument();
  });

  it("adds open class to morph the hamburger into an X", async () => {
    const user = userEvent.setup();
    render(
      <SterlingGateKineticNavigation
        navItems={navItems}
        siteName="Kamiyon Studio"
      />,
    );

    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle).not.toHaveClass("open");

    await user.click(toggle);

    expect(screen.getByRole("button", { name: "Close menu" })).toHaveClass(
      "open",
    );
  });

  it("renders a collapsible Services dropdown and standalone links without toggles", async () => {
    const user = userEvent.setup();
    const itemsWithDropdown = [
      { label: "About", href: "/about" },
      {
        label: "Services",
        href: "/services",
        children: [
          { label: "Game Development", href: "/services/game-development" },
          { label: "Branding", href: "/services/branding" },
        ],
      },
      { label: "Portfolio", href: "/portfolio" },
    ];

    render(
      <SterlingGateKineticNavigation
        navItems={itemsWithDropdown}
        siteName="Kamiyon Studio"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Open menu" }));

    expect(screen.getByRole("link", { name: "Portfolio" })).toHaveAttribute(
      "href",
      "/portfolio",
    );
    expect(
      screen.queryByRole("button", { name: "Expand Portfolio" }),
    ).not.toBeInTheDocument();

    const expandServices = screen.getByRole("button", {
      name: "Expand Services",
    });
    expect(expandServices).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("link", { name: "Game Development" }),
    ).not.toBeInTheDocument();

    await user.click(expandServices);

    expect(
      screen.getByRole("button", { name: "Collapse Services" }),
    ).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("link", { name: "Game Development" }),
    ).toHaveAttribute("href", "/services/game-development");
    expect(screen.getByRole("link", { name: "Branding" })).toHaveAttribute(
      "href",
      "/services/branding",
    );

    const panel = document.getElementById(expandServices.getAttribute("aria-controls")!);
    expect(panel).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Collapse Services" }));
    expect(expandServices).toHaveAttribute("aria-expanded", "false");
    expect(panel).not.toBeVisible();
  });
});
