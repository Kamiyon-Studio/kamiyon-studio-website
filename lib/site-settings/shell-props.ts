import type { Cta, SiteSettings, SocialLink } from "@/lib/cms/types";
import { editorLink } from "@/lib/cms/editor-link";
import { getCmsImageUrl } from "@/lib/cms/image";
import {
  DEFAULT_FOOTER_COPYRIGHT_SUFFIX,
  DEFAULT_FOOTER_CTA_HEADING,
  DEFAULT_FOOTER_LOCATION,
  DEFAULT_FOOTER_LOCATION_PREFIX,
  DEFAULT_FOOTER_MARQUEE_KEYWORDS,
  DEFAULT_FOOTER_SECONDARY_CTA_HREF,
  DEFAULT_FOOTER_SECONDARY_CTA_LABEL,
} from "@/lib/cms/fallbacks/site-settings";
import { INTERIM_CONTACT_FORM_URL, PUBLIC_EMAIL } from "@/lib/contact/channels";
import {
  CONTACT_CTA,
  FOOTER_LEGAL_LINKS,
  HEADER_CTA,
  HEADER_LINKS,
  PRIMARY_NAV_ITEMS,
  type NavItem,
  type NavSocialLink,
} from "@/lib/config/navigation";
import { SITE_MOTTO, SITE_NAME } from "@/lib/seo/constants";

function isContactCtaHref(href: string): boolean {
  return (
    href === "/contact" ||
    href === INTERIM_CONTACT_FORM_URL ||
    href === CONTACT_CTA.href ||
    href.startsWith("https://docs.google.com/forms/")
  );
}

export type ShellNavProps = {
  headerLogo: string;
  footerLogo: string;
  headerLinks: readonly NavItem[];
  headerCta: NavItem;
  navItems: readonly NavItem[];
  contactCta: NavItem;
  footerLinks: readonly NavItem[];
  footerCta: NavItem;
  footerLegalLinks: readonly NavItem[];
  siteName: string;
  footerMotto: string;
  socialLinks: readonly NavSocialLink[];
  footerMarqueeKeywords: readonly string[];
  footerCtaHeading: string;
  footerSecondaryCtaLabel: string;
  footerSecondaryCtaHref: string;
  footerCopyrightSuffix: string;
  footerLocationPrefix: string;
  footerLocation: string;
};

const PLATFORM_LABELS: Record<SocialLink["platform"], string> = {
  facebook: "Facebook",
  linkedin: "LinkedIn",
  itch: "itch.io",
  youtube: "YouTube",
  x: "X",
  instagram: "Instagram",
  tiktok: "TikTok",
  github: "GitHub",
  email: "Email",
};

export function getContactCtaFromSettings(globalCtas: Cta[]): NavItem {
  const contactCta = globalCtas.find((cta) => isContactCtaHref(cta.href));
  return siteLink(contactCta) ?? CONTACT_CTA;
}

function siteLink(link?: Cta): NavItem | undefined {
  const label = link?.label.trim();
  const href = editorLink(link?.href);
  if (label && href) return { label, href };
}

function siteLinks(links: Cta[] | undefined, fallback: readonly NavItem[]): readonly NavItem[] {
  const items = (links ?? []).map(siteLink).filter((item) => item !== undefined);
  return items.length ? items : fallback;
}

export function mapSocialLinksForShell(socialLinks: SocialLink[], publicEmail?: string): NavSocialLink[] {
  return socialLinks.flatMap((link) => {
    if (!Object.hasOwn(PLATFORM_LABELS, link.platform)) return [];
    let url = link.url.trim();
    if (link.platform === "email") {
      url = url.replace(/^mailto:/i, "");
      if (url === "kamiyonstudio@gmail.com" || url === PUBLIC_EMAIL) {
        url = publicEmail?.trim() || PUBLIC_EMAIL;
      }
      url = `mailto:${url}`;
    }
    const href = editorLink(url);
    if (!href && !link.isPlaceholder) return [];
    return [{
      label: link.label.trim() || PLATFORM_LABELS[link.platform],
      href,
      comingSoon: Boolean(link.isPlaceholder),
      platform: link.platform,
    }];
  });
}

export function getFooterMotto(settings: SiteSettings): string {
  return settings.footerText?.trim() || settings.tagline?.trim() || SITE_MOTTO;
}

function resolveString(
  value: string | undefined,
  fallback: string,
): string {
  // Preserve intentional leading/trailing spaces (e.g. "Based in ").
  if (value === undefined || value.trim() === "") {
    return fallback;
  }
  return value;
}

function resolveMarqueeKeywords(
  value: string[] | undefined,
): readonly string[] {
  if (!value || value.length === 0) {
    return DEFAULT_FOOTER_MARQUEE_KEYWORDS;
  }
  return value;
}

export function buildShellNavProps(settings: SiteSettings): ShellNavProps {
  const legacyContact = getContactCtaFromSettings(settings.globalCtas);
  const headerLogo = editorLink(getCmsImageUrl(settings.headerLogo), "/logo.svg");
  const navItems = siteLinks(settings.menuLinks, PRIMARY_NAV_ITEMS);

  return {
    headerLogo,
    footerLogo: editorLink(getCmsImageUrl(settings.footerLogo), headerLogo),
    headerLinks: siteLinks(settings.headerLinks, HEADER_LINKS),
    headerCta: siteLink(settings.headerCta) ?? HEADER_CTA,
    navItems,
    contactCta: siteLink(settings.menuCta) ?? legacyContact,
    footerLinks: siteLinks(settings.footerLinks, navItems),
    footerCta: siteLink(settings.footerCta) ?? legacyContact,
    footerLegalLinks: siteLinks(settings.footerLegalLinks, FOOTER_LEGAL_LINKS),
    siteName: settings.siteName.trim() || SITE_NAME,
    footerMotto: getFooterMotto(settings),
    socialLinks: mapSocialLinksForShell(settings.socialLinks, settings.publicEmail),
    footerMarqueeKeywords: resolveMarqueeKeywords(settings.footerMarqueeKeywords),
    footerCtaHeading: resolveString(
      settings.footerCtaHeading,
      DEFAULT_FOOTER_CTA_HEADING,
    ),
    footerSecondaryCtaLabel: resolveString(
      settings.footerSecondaryCtaLabel,
      DEFAULT_FOOTER_SECONDARY_CTA_LABEL,
    ),
    footerSecondaryCtaHref: editorLink(
      settings.footerSecondaryCtaHref,
      DEFAULT_FOOTER_SECONDARY_CTA_HREF,
    ),
    footerCopyrightSuffix: resolveString(
      settings.footerCopyrightSuffix,
      DEFAULT_FOOTER_COPYRIGHT_SUFFIX,
    ),
    footerLocationPrefix: resolveString(
      settings.footerLocationPrefix,
      DEFAULT_FOOTER_LOCATION_PREFIX,
    ),
    footerLocation: resolveString(
      settings.footerLocation,
      DEFAULT_FOOTER_LOCATION,
    ),
  };
}
