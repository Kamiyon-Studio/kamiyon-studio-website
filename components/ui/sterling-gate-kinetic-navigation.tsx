"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { CustomEase } from "gsap/CustomEase";

import { SameRouteLink } from "@/components/ui/SameRouteLink";
import { useNavTheme } from "@/hooks/useNavTheme";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap } from "@/lib/gsap";

import "./sterling-gate-kinetic-navigation.css";

type SterlingGateNavItem = {
  label: string;
  href: string;
  children?: readonly { label: string; href: string }[];
};

export type SterlingGateKineticNavigationProps = {
  navItems: readonly SterlingGateNavItem[];
  contactCta?: SterlingGateNavItem;
  siteName: string;
  logoSrc?: string;
};

type CleanupItem = Element & { _sgCleanup?: () => void };

let customEaseReady = false;

function ensureCustomEase(): void {
  if (typeof window === "undefined" || customEaseReady) {
    return;
  }

  try {
    gsap.registerPlugin(CustomEase);
    if (!gsap.parseEase("main")) {
      CustomEase.create("main", "0.65, 0.01, 0.05, 0.99");
    }
    gsap.defaults({ ease: "main", duration: 0.7 });
    customEaseReady = true;
  } catch {
    gsap.defaults({ ease: "power2.out", duration: 0.7 });
    customEaseReady = true;
  }
}

function AmbientShapes() {
  return (
    <div className="ambient-background-shapes" aria-hidden="true">
      <svg className="bg-shape bg-shape-1" viewBox="0 0 400 400" fill="none">
        <circle
          className="shape-element"
          cx="80"
          cy="120"
          r="40"
          fill="rgba(255,121,152,0.18)"
        />
        <circle
          className="shape-element"
          cx="300"
          cy="80"
          r="60"
          fill="rgba(233,192,128,0.16)"
        />
        <circle
          className="shape-element"
          cx="200"
          cy="300"
          r="80"
          fill="rgba(255,121,152,0.12)"
        />
        <circle
          className="shape-element"
          cx="350"
          cy="280"
          r="30"
          fill="rgba(233,192,128,0.18)"
        />
      </svg>
      <svg className="bg-shape bg-shape-2" viewBox="0 0 400 400" fill="none">
        <path
          className="shape-element"
          d="M0 200 Q100 100, 200 200 T 400 200"
          stroke="rgba(255,121,152,0.22)"
          strokeWidth="60"
          fill="none"
        />
        <path
          className="shape-element"
          d="M0 280 Q100 180, 200 280 T 400 280"
          stroke="rgba(233,192,128,0.18)"
          strokeWidth="40"
          fill="none"
        />
      </svg>
      <svg className="bg-shape bg-shape-3" viewBox="0 0 400 400" fill="none">
        <circle
          className="shape-element"
          cx="50"
          cy="50"
          r="8"
          fill="rgba(255,121,152,0.3)"
        />
        <circle
          className="shape-element"
          cx="150"
          cy="50"
          r="8"
          fill="rgba(233,192,128,0.3)"
        />
        <circle
          className="shape-element"
          cx="250"
          cy="50"
          r="8"
          fill="rgba(255,121,152,0.28)"
        />
        <circle
          className="shape-element"
          cx="350"
          cy="50"
          r="8"
          fill="rgba(233,192,128,0.28)"
        />
        <circle
          className="shape-element"
          cx="100"
          cy="150"
          r="12"
          fill="rgba(255,121,152,0.25)"
        />
        <circle
          className="shape-element"
          cx="200"
          cy="150"
          r="12"
          fill="rgba(233,192,128,0.25)"
        />
        <circle
          className="shape-element"
          cx="300"
          cy="150"
          r="12"
          fill="rgba(255,121,152,0.25)"
        />
        <circle
          className="shape-element"
          cx="50"
          cy="250"
          r="10"
          fill="rgba(233,192,128,0.3)"
        />
        <circle
          className="shape-element"
          cx="150"
          cy="250"
          r="10"
          fill="rgba(255,121,152,0.3)"
        />
        <circle
          className="shape-element"
          cx="250"
          cy="250"
          r="10"
          fill="rgba(233,192,128,0.3)"
        />
        <circle
          className="shape-element"
          cx="350"
          cy="250"
          r="10"
          fill="rgba(255,121,152,0.3)"
        />
      </svg>
      <svg className="bg-shape bg-shape-4" viewBox="0 0 400 400" fill="none">
        <path
          className="shape-element"
          d="M100 100 Q150 50, 200 100 Q250 150, 200 200 Q150 250, 100 200 Q50 150, 100 100"
          fill="rgba(255,121,152,0.14)"
        />
        <path
          className="shape-element"
          d="M250 200 Q300 150, 350 200 Q400 250, 350 300 Q300 350, 250 300 Q200 250, 250 200"
          fill="rgba(233,192,128,0.12)"
        />
      </svg>
      <svg className="bg-shape bg-shape-5" viewBox="0 0 400 400" fill="none">
        <line
          className="shape-element"
          x1="0"
          y1="100"
          x2="300"
          y2="400"
          stroke="rgba(255,121,152,0.16)"
          strokeWidth="30"
        />
        <line
          className="shape-element"
          x1="100"
          y1="0"
          x2="400"
          y2="300"
          stroke="rgba(233,192,128,0.14)"
          strokeWidth="25"
        />
        <line
          className="shape-element"
          x1="200"
          y1="0"
          x2="400"
          y2="200"
          stroke="rgba(255,121,152,0.12)"
          strokeWidth="20"
        />
      </svg>
    </div>
  );
}

function DropdownChevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`menu-dropdown-chevron${open ? " is-open" : ""}`.trim()}
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 5.25L7 8.75L10.5 5.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SterlingGateKineticNavigation({
  navItems,
  contactCta,
  siteName,
  logoSrc = "/logo.svg",
}: SterlingGateKineticNavigationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdownHref, setOpenDropdownHref] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const menuId = useId();
  const navTheme = useNavTheme({
    forcedTheme: isMenuOpen ? "dark" : null,
  });

  useEffect(() => {
    if (!containerRef.current || reduceMotion) {
      return;
    }

    ensureCustomEase();
    const root = containerRef.current;

    const ctx = gsap.context(() => {
      const menuItems = root.querySelectorAll(".menu-list-item[data-shape]");
      const shapesContainer = root.querySelector(".ambient-background-shapes");

      menuItems.forEach((item) => {
        const shapeIndex = item.getAttribute("data-shape");
        const shape = shapesContainer?.querySelector(`.bg-shape-${shapeIndex}`);
        if (!shape) {
          return;
        }

        const shapeEls = shape.querySelectorAll(".shape-element");

        const onEnter = () => {
          shapesContainer?.querySelectorAll(".bg-shape").forEach((node) => {
            node.classList.remove("active");
          });
          shape.classList.add("active");
          gsap.fromTo(
            shapeEls,
            { scale: 0.5, opacity: 0, y: -10 },
            {
              scale: 1,
              opacity: 1,
              y: 0,
              duration: 0.6,
              stagger: 0.08,
              ease: "back.out(1.7)",
              overwrite: "auto",
            },
          );
        };

        const onLeave = () => {
          gsap.to(shapeEls, {
            scale: 0.8,
            opacity: 0,
            duration: 0.3,
            ease: "power2.in",
            onComplete: () => shape.classList.remove("active"),
            overwrite: "auto",
          });
        };

        item.addEventListener("mouseenter", onEnter);
        item.addEventListener("mouseleave", onLeave);
        (item as CleanupItem)._sgCleanup = () => {
          item.removeEventListener("mouseenter", onEnter);
          item.removeEventListener("mouseleave", onLeave);
        };
      });
    }, containerRef);

    return () => {
      ctx.revert();
      root.querySelectorAll(".menu-list-item[data-shape]").forEach((item) => {
        (item as CleanupItem)._sgCleanup?.();
      });
    };
  }, [reduceMotion, navItems]);

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    const root = containerRef.current;
    const navWrap = root.querySelector<HTMLElement>(".nav-overlay-wrapper");
    const menu = root.querySelector<HTMLElement>(".menu-content");
    const overlay = root.querySelector<HTMLElement>(".overlay");
    const bgPanels = root.querySelectorAll(".backdrop-layer");
    const menuLinks = root.querySelectorAll(".nav-link");
    const fadeTargets = root.querySelectorAll("[data-menu-fade]");
    const rotateTargets = root.querySelectorAll(
      ".nav-link-text[data-menu-fade]",
    );

    if (!navWrap || !menu || !overlay) {
      return;
    }

    if (reduceMotion) {
      if (isMenuOpen) {
        navWrap.style.display = "block";
        navWrap.setAttribute("data-nav", "open");
        gsap.set([overlay, menu, bgPanels, menuLinks, fadeTargets], {
          clearProps: "all",
          autoAlpha: 1,
          xPercent: 0,
          yPercent: 0,
          rotate: 0,
        });
      } else {
        navWrap.setAttribute("data-nav", "closed");
        navWrap.style.display = "none";
      }
      return;
    }

    ensureCustomEase();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      if (isMenuOpen) {
        navWrap.setAttribute("data-nav", "open");
        tl.set(navWrap, { display: "block" }).set(menu, { xPercent: 0 }, "<");
        tl.fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1 }, "<")
          .fromTo(
            bgPanels,
            { xPercent: 101 },
            { xPercent: 0, stagger: 0.12, duration: 0.575 },
            "<",
          )
          .fromTo(
            menuLinks,
            { yPercent: 140, rotate: 10 },
            { yPercent: 0, rotate: 0, stagger: 0.05, duration: 0.45 },
            "<+=0.30",
          );

        if (fadeTargets.length) {
          tl.fromTo(
            fadeTargets,
            { autoAlpha: 0, yPercent: 100 },
            {
              autoAlpha: 1,
              yPercent: 0,
              stagger: 0.04,
              duration: 0.4,
              clearProps: "all",
            },
            "<+=0.1",
          );
        }

        if (rotateTargets.length) {
          tl.fromTo(
            rotateTargets,
            { rotate: 5, transformOrigin: "left center" },
            { rotate: 0, stagger: 0.04, duration: 0.4, clearProps: "all" },
            "<+=0.1",
          );
        }
      } else {
        navWrap.setAttribute("data-nav", "closed");
        tl.to(overlay, { autoAlpha: 0 }).to(menu, { xPercent: 120 }, "<");
        tl.set(navWrap, { display: "none" });
      }
    }, containerRef);

    return () => ctx.revert();
  }, [isMenuOpen, reduceMotion]);

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    const root = containerRef.current;
    const panels = root.querySelectorAll<HTMLElement>("[data-dropdown-panel]");

    panels.forEach((panel) => {
      const href = panel.getAttribute("data-dropdown-panel");
      const open = openDropdownHref === href;
      const links = panel.querySelectorAll<HTMLElement>(".nav-sublink");

      gsap.killTweensOf(panel);
      gsap.killTweensOf(links);

      if (reduceMotion) {
        gsap.set(panel, {
          height: open ? "auto" : 0,
          overflow: "hidden",
          autoAlpha: open ? 1 : 0,
        });
        gsap.set(links, {
          clearProps: "transform",
          autoAlpha: open ? 1 : 0,
          y: 0,
        });
        return;
      }

      ensureCustomEase();

      if (open) {
        gsap.set(panel, { overflow: "hidden", autoAlpha: 1 });
        gsap.fromTo(
          panel,
          { height: 0 },
          {
            height: "auto",
            duration: 0.45,
            ease: "main",
            overwrite: "auto",
            onComplete: () => {
              gsap.set(panel, { clearProps: "overflow" });
            },
          },
        );
        gsap.fromTo(
          links,
          { y: 10, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.35,
            stagger: 0.055,
            delay: 0.06,
            ease: "power2.out",
            overwrite: "auto",
          },
        );
        return;
      }

      const currentHeight = panel.getBoundingClientRect().height;
      if (currentHeight < 1) {
        gsap.set(panel, { height: 0, overflow: "hidden", autoAlpha: 0 });
        gsap.set(links, { autoAlpha: 0, y: 8 });
        return;
      }

      gsap.set(panel, { overflow: "hidden" });
      gsap.to(links, {
        y: -6,
        autoAlpha: 0,
        duration: 0.18,
        stagger: 0.03,
        ease: "power2.in",
        overwrite: "auto",
      });
      gsap.to(panel, {
        height: 0,
        autoAlpha: 0,
        duration: 0.35,
        delay: 0.04,
        ease: "power2.in",
        overwrite: "auto",
      });
    });
  }, [openDropdownHref, reduceMotion]);

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isMenuOpen) {
        setIsMenuOpen(false);
        setOpenDropdownHref(null);
      }
    };

    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isMenuOpen]);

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
          !element.closest('[aria-hidden="true"], [inert]'),
      );
    const handleTab = (event: KeyboardEvent) => {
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
    document.addEventListener("keydown", handleTab);
    return () => {
      document.removeEventListener("keydown", handleTab);
      document.body.style.overflow = previousOverflow;
      covered.forEach(({ element, inert }) => {
        element.toggleAttribute("inert", inert);
      });
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [isMenuOpen]);

  const toggleMenu = () => {
    setIsMenuOpen((open) => {
      if (open) {
        setOpenDropdownHref(null);
      }
      return !open;
    });
  };
  const closeMenu = () => {
    setIsMenuOpen(false);
    setOpenDropdownHref(null);
  };

  const toggleDropdown = (href: string) => {
    setOpenDropdownHref((current) => (current === href ? null : href));
  };

  return (
    <div
      className="sterling-gate"
      ref={containerRef}
      data-nav-theme={navTheme}
      role={isMenuOpen ? "dialog" : undefined}
      aria-modal={isMenuOpen ? true : undefined}
      aria-label={isMenuOpen ? "Site navigation" : undefined}
    >
      <div className="site-header-wrapper">
        <header className="header">
          <div className="container is--full">
            <nav className="nav-row" aria-label="Primary">
              <SameRouteLink
                href="/"
                className="nav-logo-row"
                aria-label={`${siteName} — Home`}
                onNavigate={closeMenu}
              >
                <Image
                  src={logoSrc}
                  alt=""
                  width={44}
                  height={44}
                  className="nav-logo-mark"
                  priority
                />
                {!isMenuOpen && <span className="studio-wordmark">{siteName}</span>}
              </SameRouteLink>
              <div className="nav-row__right">
                {!isMenuOpen && (
                  <div className="studio-links">
                    <SameRouteLink href="/portfolio" onNavigate={closeMenu}>Work</SameRouteLink>
                    <SameRouteLink href="/services" onNavigate={closeMenu}>Services</SameRouteLink>
                    <SameRouteLink href="/contact" onNavigate={closeMenu}>Contact</SameRouteLink>
                  </div>
                )}
                <button
                  type="button"
                  className={`nav-close-btn${isMenuOpen ? " open" : ""}`.trim()}
                  onClick={toggleMenu}
                  aria-expanded={isMenuOpen}
                  aria-controls={menuId}
                  aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                >
                  <span className="nav-hamburger" aria-hidden="true">
                    <span className="nav-hamburger-line" />
                    <span className="nav-hamburger-line" />
                    <span className="nav-hamburger-line" />
                  </span>
                </button>
              </div>
            </nav>
          </div>
        </header>
      </div>

      <section className="fullscreen-menu-container" aria-hidden={!isMenuOpen}>
        <div data-nav="closed" className="nav-overlay-wrapper" id={menuId}>
          <div className="overlay" onClick={closeMenu} />
          <nav className="menu-content" aria-label="Site sections">
            <div className="menu-bg">
              <div className="backdrop-layer first" />
              <div className="backdrop-layer second" />
              <div className="backdrop-layer" />
              <AmbientShapes />
            </div>

            <div className="menu-content-wrapper">
              <ul className="menu-list">
                {navItems.map((item, index) => {
                  const hasChildren = Boolean(
                    item.children && item.children.length > 0,
                  );
                  const isDropdownOpen = openDropdownHref === item.href;
                  const sublistId = `${menuId}-sub-${index}`;

                  return (
                    <li
                      key={`${item.href}-${item.label}`}
                      className="menu-list-item"
                      data-shape={String((index % 5) + 1)}
                    >
                      <div className="menu-item-row">
                        <SameRouteLink
                          href={item.href}
                          className="nav-link w-inline-block"
                          onNavigate={closeMenu}
                        >
                          <p className="nav-link-text" data-menu-fade="">
                            {item.label}
                          </p>
                          <div
                            className="nav-link-hover-bg"
                            aria-hidden="true"
                          />
                        </SameRouteLink>
                        {hasChildren ? (
                          <button
                            type="button"
                            className={`menu-dropdown-toggle${isDropdownOpen ? " is-open" : ""}`.trim()}
                            aria-expanded={isDropdownOpen}
                            aria-controls={sublistId}
                            aria-label={
                              isDropdownOpen
                                ? `Collapse ${item.label}`
                                : `Expand ${item.label}`
                            }
                            onClick={() => toggleDropdown(item.href)}
                          >
                            <DropdownChevron open={isDropdownOpen} />
                          </button>
                        ) : null}
                      </div>
                      {hasChildren && item.children ? (
                        <div
                          id={sublistId}
                          className={`menu-sublist-panel${isDropdownOpen ? " is-open" : ""}`.trim()}
                          data-dropdown-panel={item.href}
                          aria-hidden={!isDropdownOpen}
                        >
                          <ul className="menu-sublist" data-menu-fade="">
                            {item.children.map((child) => (
                              <li key={`${child.href}-${child.label}`}>
                                <SameRouteLink
                                  href={child.href}
                                  className="nav-sublink"
                                  onNavigate={closeMenu}
                                  tabIndex={isDropdownOpen ? undefined : -1}
                                >
                                  {child.label}
                                </SameRouteLink>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              {contactCta ? (
                <SameRouteLink
                  href={contactCta.href}
                  className="menu-cta"
                  data-menu-fade=""
                  onNavigate={closeMenu}
                >
                  {contactCta.label}
                </SameRouteLink>
              ) : null}
            </div>
          </nav>
        </div>
      </section>
    </div>
  );
}
