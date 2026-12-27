import { legalDefaults } from "@/lib/cms/legal-defaults";
import { mapSiteSettings } from "@/lib/cms/mappers";
import type { NavItem } from "@/lib/config/navigation";
import { PUBLIC_EMAIL } from "@/lib/contact/channels";
import { buildShellNavProps } from "@/lib/site-settings/shell-props";

import { buildSiteSettingsDocument } from "../seed/builders/site-settings";

function menuItems(links: readonly NavItem[]) {
  return links.map(({ label, href }, index) => ({
    _key: `link-${index + 1}`,
    _type: "navigationLink",
    label,
    href,
  }));
}

/** Populate the editable controls on the in-memory staging copy only. */
export function prepareShell(docs: Record<string, unknown>[]): void {
  let site = docs.find((doc) => doc._id === "siteSettings");
  if (!site) {
    site = buildSiteSettingsDocument();
    docs.push(site);
  }
  if (!site.publicEmail || site.publicEmail === "kamiyonstudio@gmail.com") site.publicEmail = PUBLIC_EMAIL;
  const settings = mapSiteSettings(site);
  if (!settings) throw new Error("Site settings require a site name.");
  const shell = buildShellNavProps(settings);

  site.headerLogo ??= { _type: "r2Asset", url: shell.headerLogo, alt: shell.siteName };
  site.footerLogo ??= { _type: "r2Asset", url: shell.footerLogo, alt: shell.siteName };
  site.headerLinks ??= menuItems(shell.headerLinks);
  site.headerCta ??= { ...shell.headerCta };
  site.menuLinks ??= menuItems(shell.navItems);
  site.menuCta ??= { ...shell.contactCta };
  site.footerLinks ??= menuItems(shell.footerLinks);
  site.footerCta ??= { ...shell.footerCta };
  site.footerLegalLinks ??= menuItems(shell.footerLegalLinks);
  site.footerText ??= shell.footerMotto;
  site.footerCtaHeading ??= shell.footerCtaHeading;
  site.footerSecondaryCtaLabel ??= shell.footerSecondaryCtaLabel;
  site.footerSecondaryCtaHref ??= shell.footerSecondaryCtaHref;
  site.footerCopyrightSuffix ??= shell.footerCopyrightSuffix;
  site.footerLocationPrefix ??= shell.footerLocationPrefix;
  site.footerLocation ??= shell.footerLocation;
  if (Array.isArray(site.socialLinks)) {
    for (const link of site.socialLinks) {
      if (link?.platform === "email" && link.url === "mailto:kamiyonstudio@gmail.com") {
        link.url = `mailto:${site.publicEmail}`;
      }
    }
  }
  for (const [type, defaults] of Object.entries(legalDefaults)) {
    if (!docs.some((doc) => doc._id === type)) {
      docs.push({ _id: type, _type: type, ...structuredClone(defaults) });
    }
  }
}
