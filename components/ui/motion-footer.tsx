"use client";

import { ArrowUp, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { usePathname } from "next/navigation";

import { Blossoms, Flowers } from "@/components/sections/Blossoms";
import { SameRouteLink } from "@/components/ui/SameRouteLink";
import {
  SocialPlatformIcon,
  SOCIAL_PLATFORM_LABELS,
} from "@/components/ui/social-platform-icons";
import type { NavItem, NavSocialLink } from "@/lib/config/navigation";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import {
  DEFAULT_FOOTER_COPYRIGHT_SUFFIX,
  DEFAULT_FOOTER_CTA_HEADING,
  DEFAULT_FOOTER_LOCATION,
  DEFAULT_FOOTER_LOCATION_PREFIX,
  DEFAULT_FOOTER_SECONDARY_CTA_HREF,
  DEFAULT_FOOTER_SECONDARY_CTA_LABEL,
} from "@/lib/cms/fallbacks/site-settings";

import "./motion-footer.css";

const currentYear = new Date().getFullYear();

export type CinematicFooterProps = {
  siteName: string;
  footerMotto: string;
  navItems: readonly NavItem[];
  socialLinks: readonly NavSocialLink[];
  contactCta: NavItem;
  footerCtaHeading?: string;
  footerSecondaryCtaLabel?: string;
  footerSecondaryCtaHref?: string;
  footerCopyrightSuffix?: string;
  footerLocationPrefix?: string;
  footerLocation?: string;
};

function SocialLink({ link }: { link: NavSocialLink }) {
  const platform = link.platform;
  const label = platform ? SOCIAL_PLATFORM_LABELS[platform] : link.label;
  const icon = platform ? <SocialPlatformIcon platform={platform} /> : link.label;
  if (link.comingSoon) {
    return (
      <span className="footer-social-icon opacity-40" aria-label={`${label} (coming soon)`} role="img">
        {icon}
      </span>
    );
  }
  const email = platform === "email";
  return (
    <a
      className="footer-social-icon"
      href={email && !link.href.startsWith("mailto:") ? `mailto:${link.href}` : link.href}
      aria-label={label}
      rel={email ? undefined : "noopener noreferrer"}
      target={email ? undefined : "_blank"}
    >
      {icon}
    </a>
  );
}

function scrollToTop() {
  document.getElementById("main-content")?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

export function CinematicFooter({
  siteName,
  footerMotto,
  navItems,
  socialLinks,
  contactCta,
  footerCtaHeading = DEFAULT_FOOTER_CTA_HEADING,
  footerSecondaryCtaLabel = DEFAULT_FOOTER_SECONDARY_CTA_LABEL,
  footerSecondaryCtaHref = DEFAULT_FOOTER_SECONDARY_CTA_HREF,
  footerCopyrightSuffix = DEFAULT_FOOTER_COPYRIGHT_SUFFIX,
  footerLocationPrefix = DEFAULT_FOOTER_LOCATION_PREFIX,
  footerLocation = DEFAULT_FOOTER_LOCATION,
}: CinematicFooterProps) {
  const home = usePathname() === "/";

  return (
    <footer id="home-contact" className={home ? "garden-footer garden-footer--home" : "garden-footer"}>
      <div className="footer-sky" aria-hidden>
        {home && <Blossoms petalCount={4} />}
        <svg viewBox="0 0 1440 124" preserveAspectRatio="none">
          <path fill="#873758" d="M0 0Q200 102 442 108T1012 123Q1262 69 1440 14V124H0Z" />
          <path fill="#e46591" d="M0 52Q167 51 301 95T623 120Q897 65 1100 99T1440 46V124H0Z" />
          <path fill="#ff9fbf" d="M0 104Q280 38 505 114T856 97Q1112 27 1440 98V124H0Z" />
        </svg>
        <svg viewBox="0 0 240 100">
          <Flowers blooms={[[16,74,20,"#fff8eb"],[69,34,33,"#ff699f"],[118,52,17,"#fff2fa"],[192,76,32,"#ffa7c3"]]} />
        </svg>
      </div>

      <div className="footer-details">
        <div>
          <SameRouteLink className="footer-signature" href="/">
            <Image width={52} height={52} src="/logo.svg" unoptimized alt="" />
            {siteName}
          </SameRouteLink>
          <p className="footer-motto">{footerMotto}</p>
          {socialLinks.length > 0 && (
            <nav aria-label="Connect" className="footer-socials">
              {socialLinks.map(link => <SocialLink key={link.label} link={link} />)}
            </nav>
          )}
        </div>
        <nav aria-label="Footer">
          <ul>
            {navItems.map(item => (
              <li key={item.href}>
                <SameRouteLink href={item.href} className="footer-text-link">
                  {item.label}
                </SameRouteLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="footer-contact">
          {!home && <h2>{footerCtaHeading}</h2>}
          <SameRouteLink href={contactCta.href} className="footer-text-link">
            {contactCta.label} <ArrowUpRight size={18} aria-hidden />
          </SameRouteLink>
          <SameRouteLink href={footerSecondaryCtaHref} className="footer-text-link">
            {footerSecondaryCtaLabel} <ArrowUpRight size={18} aria-hidden />
          </SameRouteLink>
        </div>
      </div>

      <div className="footer-credits">
        <div>
          <p>© {currentYear} {siteName}. {footerCopyrightSuffix}</p>
          <p>{footerLocationPrefix}{footerLocation}</p>
        </div>
        <SameRouteLink href="/privacy">Privacy</SameRouteLink>
        <SameRouteLink href="/terms">Website terms</SameRouteLink>
        <button type="button" onClick={scrollToTop} aria-label="Back to top">
          <ArrowUp size={21} aria-hidden />
        </button>
      </div>
    </footer>
  );
}
