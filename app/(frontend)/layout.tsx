import { serializeJsonLd } from "@/lib/seo/serialize-jsonld";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { CloudflareWebAnalytics } from "@/components/analytics/CloudflareWebAnalytics";
import { KitNewsletter } from "@/components/layout/KitNewsletter";
import { PageShell } from "@/components/layout/PageShell";
import { AnimationProviders } from "@/components/providers/AnimationProviders";
import { getSiteSettingsContent } from "@/lib/cms/site-settings-content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getOrganizationJsonLd } from "@/lib/seo/organization-jsonld";
import { SITE_URL } from "@/lib/seo/site-url";
import { getWebsiteJsonLd } from "@/lib/seo/website-jsonld";
import { siteSeoDefaults } from "@/lib/site-settings/metadata";
import { buildShellNavProps } from "@/lib/site-settings/shell-props";
import "@/lib/fontawesome";
import "../globals.css";
import "./studio.css";
import "./inside.css";

const handwriting = localFont({
  src: "./fonts/pacifico-latin-400-normal.woff2",
  variable: "--font-handwriting",
  weight: "400",
  display: "swap",
  adjustFontFallback: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const defaults = siteSeoDefaults(await getSiteSettingsContent());
  return {
    ...buildPageMetadata({ ...defaults, path: "/" }),
    metadataBase: new URL(SITE_URL),
    title: { default: defaults.title, template: `%s | ${defaults.siteName}` },
    alternates: { types: { "application/rss+xml": "/feed.xml" } },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettingsContent();
  const { siteName: name, description } = siteSeoDefaults(settings);
  const { headerLogo, socialLinks } = buildShellNavProps(settings);
  const organization = getOrganizationJsonLd();
  const organizationJsonLd = {
    ...organization,
    name,
    description,
    email: settings.publicEmail?.trim() || organization.email,
    logo: new URL(headerLogo, organization.url).href,
    sameAs: socialLinks.filter((link) => !link.comingSoon && link.href.startsWith("https://"))
      .map((link) => link.href),
  };
  const websiteJsonLd = { ...getWebsiteJsonLd(), name, description };

  return (
    <html
      lang="en"
      data-theme="kamiyon"
      className={`${handwriting.variable} scheme-light h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-body">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(organizationJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(websiteJsonLd),
          }}
        />
        <AnimationProviders>
          <PageShell>{children}</PageShell>
        </AnimationProviders>
        <CloudflareWebAnalytics />
        <KitNewsletter />
      </body>
    </html>
  );
}
