import { createElement } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { testShellProps } from "@/components/layout/test-shell-props";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/"),
}));

vi.mock("@/lib/motion/reduced-motion", () => ({
  prefersReducedMotion: vi.fn(() => false),
}));

vi.mock("@/components/ui/social-platform-icons", () => ({
  SOCIAL_PLATFORM_LABELS: {
    facebook: "Facebook",
    linkedin: "LinkedIn",
    itch: "itch.io",
    youtube: "YouTube",
    x: "X",
    email: "Email",
    instagram: "Instagram",
    tiktok: "TikTok",
    github: "GitHub",
  },
  SocialPlatformIcon: ({
    platform,
  }: {
    platform: string;
    size?: number;
  }) => createElement("span", { "data-platform": platform }, platform),
}));

import { usePathname } from "next/navigation";

import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

import { CinematicFooter } from "./motion-footer";

beforeEach(() => {
  vi.mocked(prefersReducedMotion).mockReturnValue(false);
  vi.mocked(usePathname).mockReturnValue("/about");
});

describe("CinematicFooter", () => {
  it("uses an edited logo, legal links and social labels with the correct tab behavior", () => {
    const { container } = render(
      <CinematicFooter
        {...testShellProps}
        logoSrc="/assets/brand.png"
        legalLinks={[{ label: "Our policies", href: "/privacy" }]}
        socialLinks={[
          { label: "Talk to us", href: "mailto:studio@example.com", platform: "email" },
          { label: "Video channel", href: "https://example.com/watch", platform: "youtube" },
        ]}
      />,
    );
    expect(container.querySelector(".footer-signature img")).toHaveAttribute("src", "/assets/brand.png");
    expect(screen.getByRole("link", { name: "Our policies" })).not.toHaveAttribute("target");
    expect(screen.getByRole("link", { name: "Talk to us" })).not.toHaveAttribute("target");
    const video = screen.getByRole("link", { name: "Video channel" });
    expect(video).toHaveAttribute("target", "_blank");
    expect(video).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("keeps the homepage invitation in the main content and provides the CMS actions in the footer", () => {
    vi.mocked(usePathname).mockReturnValue("/");
    render(<CinematicFooter {...testShellProps} />);
    expect(screen.queryByRole("heading", { name: "Ready to begin?" })).toBeNull();
    expect(screen.getByRole("link", {name: "View portfolio"})).toHaveAttribute("href", "/portfolio");
    expect(screen.getByRole("link", {name: testShellProps.contactCta.label})).toHaveAttribute("href", testShellProps.contactCta.href);
  });

  it("renders a contentinfo landmark", () => {
    render(
      <CinematicFooter {...testShellProps} />,
    );

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("renders the primary nav links under a Footer nav landmark", () => {
    render(
      <CinematicFooter {...testShellProps} />,
    );

    const nav = screen.getByRole("navigation", { name: "Footer" });
    expect(nav).toBeInTheDocument();

    const services = screen.getByRole("link", { name: "Services" });
    const portfolio = screen.getByRole("link", { name: "Portfolio" });
    const blog = screen.getByRole("link", { name: "Blog" });

    expect(services).toHaveAttribute("href", "/services");
    expect(portfolio).toHaveAttribute("href", "/portfolio");
    expect(blog).toHaveAttribute("href", "/blog");
    expect(screen.queryByRole("link", { name: "Products" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Community" })).not.toBeInTheDocument();

    for (const link of [services, portfolio, blog]) {
      expect(link).toHaveClass("footer-text-link");
      expect(link).not.toHaveClass("footer-glass-pill");
    }
  });

  it("does not render a Crafted with pill", () => {
    render(
      <CinematicFooter {...testShellProps} />,
    );

    expect(screen.queryByText(/Crafted with/i)).not.toBeInTheDocument();
  });

  it("renders all six social platforms as icon links with aria-labels", () => {
    render(
      <CinematicFooter {...testShellProps} />,
    );

    const expected = [
      {
        name: "Facebook",
        href: "https://www.facebook.com/kamiyonstudio",
      },
      {
        name: "LinkedIn",
        href: "https://www.linkedin.com/company/105066188/",
      },
      { name: "itch.io", href: "https://kamiyon-studio.itch.io/" },
      { name: "YouTube", href: "https://youtube.com/@kamiyonstudio" },
      { name: "X", href: "https://x.com/kamiyonstudio" },
      { name: "Email", href: "mailto:contact@kamiyonstudio.com" },
    ] as const;

    for (const { name, href } of expected) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", href);
      expect(link).not.toHaveClass("footer-glass-pill");
    }

    expect(screen.queryByText("Facebook")).not.toBeInTheDocument();
  });

  it("renders comingSoon socials as muted disabled icons without hrefs", () => {
    render(
      <CinematicFooter
        siteName={testShellProps.siteName}
        footerMotto={testShellProps.footerMotto}
        navItems={testShellProps.navItems}
        socialLinks={[
          {
            label: "Facebook",
            href: "#",
            comingSoon: true,
            platform: "facebook",
          },
        ]}
        contactCta={testShellProps.contactCta}
      />,
    );

    expect(screen.queryByText("(Coming soon)")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Facebook/ }),
    ).not.toBeInTheDocument();

    const disabledIcon = screen.getByRole("img", {
      name: "Facebook (coming soon)",
    });
    expect(disabledIcon).not.toHaveAttribute("tabindex");
    expect(disabledIcon).toHaveClass("opacity-40");
    expect(disabledIcon).not.toHaveAttribute("href");
  });

  it("renders the studio motto accessibly and location in credits", () => {
    render(
      <CinematicFooter {...testShellProps} />,
    );

    const motto = screen.getByText("Create. Play. Inspire.");
    expect(motto).toBeInTheDocument();
    expect(motto.closest("[aria-hidden='true']")).toBeNull();
    expect(
      screen.getByText(/Biñan City, Laguna, Philippines/),
    ).toBeInTheDocument();
  });

  it("renders the current year in the copyright line", () => {
    render(
      <CinematicFooter {...testShellProps} />,
    );

    expect(
      screen.getByText(
        new RegExp(`© ${new Date().getFullYear()} Kamiyon Studio`),
      ),
    ).toBeInTheDocument();
  });

  it("renders contact and portfolio primary CTAs as text links", () => {
    render(
      <CinematicFooter {...testShellProps} />,
    );

    const contact = screen.getByRole("link", {
      name: testShellProps.contactCta.label,
    });
    const portfolio = screen.getByRole("link", { name: "View portfolio" });

    expect(contact).toHaveAttribute("href", testShellProps.contactCta.href);
    expect(contact).toHaveAttribute("target", "_blank");
    expect(portfolio).toHaveAttribute("href", "/portfolio");
    expect(contact).toHaveClass("footer-text-link");
    expect(portfolio).toHaveClass("footer-text-link");
    expect(contact).not.toHaveClass("footer-glass-pill");
    expect(portfolio).not.toHaveClass("footer-glass-pill");
  });

  it("smooth-scrolls to top when a same-route footer nav link is clicked", async () => {
    vi.mocked(usePathname).mockReturnValue("/about");
    const user = userEvent.setup();
    const scrollTo = vi.fn();
    vi.stubGlobal("scrollTo", scrollTo);

    render(
      <CinematicFooter {...testShellProps} />,
    );

    await user.click(screen.getByRole("link", { name: "About" }));

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });

  it("scrolls to top when the back-to-top control is activated", async () => {
    const user = userEvent.setup();
    const scrollTo = vi.fn();
    vi.stubGlobal("scrollTo", scrollTo);

    render(
      <CinematicFooter {...testShellProps} />,
    );

    await user.click(screen.getByRole("button", { name: "Back to top" }));

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });

  it("uses instant scroll when prefers-reduced-motion is set", async () => {
    vi.mocked(prefersReducedMotion).mockReturnValue(true);
    const user = userEvent.setup();
    const scrollTo = vi.fn();
    vi.stubGlobal("scrollTo", scrollTo);

    render(
      <CinematicFooter {...testShellProps} />,
    );

    await user.click(screen.getByRole("button", { name: "Back to top" }));

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "auto" });
  });

  it("exposes a Connect landmark for social links", () => {
    render(
      <CinematicFooter {...testShellProps} />,
    );

    expect(
      screen.getByRole("navigation", { name: "Connect" }),
    ).toBeInTheDocument();
  });

  it("defaults match current hardcoded footer marketing copy", () => {
    render(
      <CinematicFooter {...testShellProps} />,
    );

    expect(
      screen.getByRole("heading", { name: "Ready to begin?" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View portfolio" }),
    ).toHaveAttribute("href", "/portfolio");
    expect(
      screen.getByText(
        new RegExp(
          `© ${new Date().getFullYear()} Kamiyon Studio\\. All rights reserved\\.`,
        ),
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Based in Biñan City, Laguna, Philippines"),
    ).toBeInTheDocument();

    expect(screen.queryByText("EdTech")).not.toBeInTheDocument();
    expect(screen.queryByText("Interactive Experiences")).not.toBeInTheDocument();
  });

  it("renders CMS footer strings when provided", () => {
    render(
      <CinematicFooter
        siteName={testShellProps.siteName}
        footerMotto={testShellProps.footerMotto}
        navItems={testShellProps.navItems}
        socialLinks={testShellProps.socialLinks}
        contactCta={testShellProps.contactCta}
        footerCtaHeading="Let's ship?"
        footerSecondaryCtaLabel="See work"
        footerSecondaryCtaHref="/work"
        footerCopyrightSuffix="Rights retained."
        footerLocationPrefix="Studio in "
        footerLocation="Manila, Philippines"
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Let's ship?" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See work" })).toHaveAttribute(
      "href",
      "/work",
    );
    expect(
      screen.getByText(
        new RegExp(
          `© ${new Date().getFullYear()} Kamiyon Studio\\. Rights retained\\.`,
        ),
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Studio in Manila, Philippines"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Ready to begin?")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "View portfolio" }),
    ).not.toBeInTheDocument();
  });
});
