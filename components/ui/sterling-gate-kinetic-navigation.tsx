"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";

import { Flowers } from "@/components/sections/Blossoms";
import { SameRouteLink } from "@/components/ui/SameRouteLink";
import { HEADER_CTA, HEADER_LINKS, type NavItem } from "@/lib/config/navigation";

import "./sterling-gate-kinetic-navigation.css";

type SterlingGateNavItem = {
  label: string;
  href: string;
  children?: readonly { label: string; href: string }[];
};

export type SterlingGateKineticNavigationProps = {
  headerLinks?: readonly NavItem[];
  headerCta?: NavItem;
  navItems: readonly SterlingGateNavItem[];
  contactCta?: SterlingGateNavItem;
  siteName: string;
  logoSrc?: string;
};

export function SterlingGateKineticNavigation({
  headerLinks = HEADER_LINKS,
  headerCta = HEADER_CTA,
  navItems,
  contactCta,
  siteName,
  logoSrc = "/logo.svg",
}: SterlingGateKineticNavigationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdownHref, setOpenDropdownHref] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const menuId = useId();

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  function closeMenu() {
    setIsMenuOpen(false);
    setOpenDropdownHref(null);
  }

  useEffect(() => {
    const root = containerRef.current;
    if (!isMenuOpen || !root) return;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    const covered: Array<{ element: HTMLElement; inert: boolean }> = [];
    let branch: HTMLElement = root;
    while (branch.parentElement) {
      for (const sibling of branch.parentElement.children) {
        if (sibling !== branch && sibling instanceof HTMLElement) {
          covered.push({ element: sibling, inert: sibling.hasAttribute("inert") });
          sibling.setAttribute("inert", "");
        }
      }
      branch = branch.parentElement;
      if (branch === document.body) break;
    }
    const trigger = root.querySelector<HTMLButtonElement>(".nav-close-btn");
    trigger?.focus();
    document.body.style.overflow = "hidden";
    const focusable = () =>
      Array.from(
        root.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex="0"]',
        ),
      ).filter(
        (element) =>
          element.tabIndex >= 0 &&
          !element.closest('[aria-hidden="true"], [inert], [hidden]'),
      );
    const handleMenuKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          !root.contains(document.activeElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          !root.contains(document.activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleMenuKey);
    return () => {
      document.removeEventListener("keydown", handleMenuKey);
      document.body.style.overflow = previousOverflow;
      covered.forEach(({ element, inert }) => {
        element.toggleAttribute("inert", inert);
      });
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [isMenuOpen]);

  return (
    <div
      className="sterling-gate"
      ref={containerRef}
      data-scrolled={scrolled}
      role={isMenuOpen ? "dialog" : undefined}
      aria-modal={isMenuOpen || undefined}
      aria-label={isMenuOpen ? "Site navigation" : undefined}
    >
      <header className="site-header-wrapper">
        <nav className="nav-row" aria-label="Primary">
          <SameRouteLink
            href="/"
            className="nav-logo-row"
            aria-label={`${siteName} — Home`}
            onNavigate={closeMenu}
          >
            <Image src={logoSrc} alt="" width={44} height={44} unoptimized className="object-contain" />
            <span>{siteName}</span>
          </SameRouteLink>
          {!isMenuOpen && (
            <div className="studio-links">
              {headerLinks.map(({ label, href }) => (
                <SameRouteLink key={href} href={href}>{label}</SameRouteLink>
              ))}
            </div>
          )}
          <div className="nav-row__right">
            {!isMenuOpen && (
              <SameRouteLink href={headerCta.href} className="studio-contact-link">
                {headerCta.label} <ArrowUpRight size={18} aria-hidden />
              </SameRouteLink>
            )}
            <button
              type="button"
              className={isMenuOpen ? "nav-close-btn open" : "nav-close-btn"}
              onClick={isMenuOpen ? closeMenu : () => setIsMenuOpen(true)}
              aria-expanded={isMenuOpen}
              aria-controls={menuId}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            >
              <span className="nav-hamburger" aria-hidden>
                <span className="nav-hamburger-line" />
                <span className="nav-hamburger-line" />
                <span className="nav-hamburger-line" />
              </span>
            </button>
          </div>
        </nav>
      </header>

      <div id={menuId} className="nav-overlay-wrapper" hidden={!isMenuOpen}>
        <div className="overlay" onClick={closeMenu} />
        <nav className="menu-content backdrop-layer" aria-label="Site sections">
          <svg className="menu-blossoms" viewBox="0 0 200 152" aria-hidden>
            <path d="M200 122Q136 40 31 17Q136 33 200 95Z" fill="#a34d68" />
            <path d="M126 58Q78 30 63 70Q93 82 126 58M157 58Q138 18 171 3Q179 40 157 58" fill="#91be76" />
            <Flowers blooms={[
              [34, 24, 19, "#ff91b3"], [74, 36, 28, "#ffcae2"], [123, 48, 38, "#ff7eab"],
              [167, 70, 25, "#ffe7f2"], [195, 112, 34, "#ff9ec1"],
            ]} />
          </svg>
          <ul className="menu-list">
            {navItems.map((item, index) => {
              const expanded = openDropdownHref === item.href;
              const sublistId = `${menuId}-sub-${index}`;

              return (
                <li key={item.href}>
                  <div className="menu-item-row">
                    <SameRouteLink href={item.href} className="nav-link" onNavigate={closeMenu}>
                      {item.label}
                    </SameRouteLink>
                    {!!item.children?.length && (
                      <button
                        type="button"
                        className="menu-dropdown-toggle"
                        aria-expanded={expanded}
                        aria-controls={sublistId}
                        aria-label={`${expanded ? "Collapse" : "Expand"} ${item.label}`}
                        onClick={() => setOpenDropdownHref(expanded ? null : item.href)}
                      >
                        <ChevronDown aria-hidden />
                      </button>
                    )}
                  </div>
                  {!!item.children?.length && (
                    <ul id={sublistId} className="menu-sublist" hidden={!expanded}>
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <SameRouteLink href={child.href} onNavigate={closeMenu}>
                            {child.label}
                          </SameRouteLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
          {contactCta && (
            <SameRouteLink href={contactCta.href} className="menu-cta" onNavigate={closeMenu}>
              {contactCta.label} <ArrowUpRight size={18} aria-hidden />
            </SameRouteLink>
          )}
        </nav>
      </div>
    </div>
  );
}
