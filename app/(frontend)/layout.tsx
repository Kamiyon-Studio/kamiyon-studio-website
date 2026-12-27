import { serializeJsonLd } from "@/lib/seo/serialize-jsonld";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { CloudflareWebAnalytics } from "@/components/analytics/CloudflareWebAnalytics";
import { PageShell } from "@/components/layout/PageShell";
import { AnimationProviders } from "@/components/providers/AnimationProviders";
import { DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/seo/constants";
import { getOrganizationJsonLd } from "@/lib/seo/organization-jsonld";
import { SITE_URL } from "@/lib/seo/site-url";
import { getWebsiteJsonLd } from "@/lib/seo/website-jsonld";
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
  openGraph: {
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    siteName: SITE_NAME,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = getOrganizationJsonLd();
  const websiteJsonLd = getWebsiteJsonLd();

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
      </body>
    </html>
  );
}
