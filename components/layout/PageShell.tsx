import type { ReactNode } from "react";

import { CinematicFooter } from "@/components/ui/motion-footer";
import { Blossoms } from "@/components/sections/Blossoms";
import { resolveWithFallback, servicesFallback } from "@/lib/cms/fallbacks";
import { getServices } from "@/lib/cms/queries";
import { getSiteSettingsContent } from "@/lib/cms/site-settings-content";
import { buildNavItemsWithDropdowns } from "@/lib/config/nav-dropdowns";
import { buildShellNavProps } from "@/lib/site-settings/shell-props";

import { SiteHeader } from "./SiteHeader";

type PageShellProps = {
  children: ReactNode;
};

export async function PageShell({ children }: PageShellProps) {
  const [settings, services] = await Promise.all([
    getSiteSettingsContent(),
    getServices(),
  ]);

  const shellProps = buildShellNavProps(settings);
  const navItems = buildNavItemsWithDropdowns({
    navItems: shellProps.navItems,
    services: resolveWithFallback(services, servicesFallback),
  });

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[var(--radius-button)] focus:bg-[var(--bg-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--text-primary)] focus:shadow-[var(--shadow-md)] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-sakura"
      >
        Skip to content
      </a>
      <SiteHeader
        logoSrc={shellProps.headerLogo}
        headerLinks={shellProps.headerLinks}
        headerCta={shellProps.headerCta}
        navItems={navItems}
        contactCta={shellProps.contactCta}
        siteName={shellProps.siteName}
        socialLinks={shellProps.socialLinks}
      />
      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 flex-1 bg-[var(--bg-primary)] outline-none"
      >
        <div className="garden-breeze" aria-hidden><Blossoms branches /></div>
        {children}
      </main>
      <CinematicFooter
        logoSrc={shellProps.footerLogo}
        navItems={shellProps.footerLinks}
        legalLinks={shellProps.footerLegalLinks}
        socialLinks={shellProps.socialLinks}
        siteName={shellProps.siteName}
        footerMotto={shellProps.footerMotto}
        contactCta={shellProps.footerCta}
        footerCtaHeading={shellProps.footerCtaHeading}
        footerSecondaryCtaLabel={shellProps.footerSecondaryCtaLabel}
        footerSecondaryCtaHref={shellProps.footerSecondaryCtaHref}
        footerCopyrightSuffix={shellProps.footerCopyrightSuffix}
        footerLocationPrefix={shellProps.footerLocationPrefix}
        footerLocation={shellProps.footerLocation}
      />
    </>
  );
}
