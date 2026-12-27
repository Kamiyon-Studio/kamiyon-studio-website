import type { Metadata } from "next";

import { getCmsImageUrl } from "@/lib/cms/image";
import type { CmsImage } from "@/lib/cms/types";
import { DEFAULT_SOCIAL_IMAGE, SITE_NAME } from "./constants";

export type BuildPageMetadataOptions = {
  siteName?: string;
  title: string;
  description: string;
  /** Route path, e.g. "/services/game-development" — resolved against metadataBase. */
  path: string;
  ogImage?: CmsImage | null;
  noIndex?: boolean;
  type?: "website" | "article";
};

/** Shared canonical, title, and sharing metadata for public pages. */
export function buildPageMetadata({
  siteName = SITE_NAME,
  title,
  description,
  path,
  ogImage,
  noIndex,
  type = "website",
}: BuildPageMetadataOptions): Metadata {
  const cmsOgImageUrl = getCmsImageUrl(ogImage);
  const cleanTitle = title.trim() || siteName;
  const pageTitle = cleanTitle.toLowerCase().includes(siteName.toLowerCase())
    ? cleanTitle
    : `${cleanTitle} | ${siteName}`;

  return {
    title: { absolute: pageTitle },
    description,
    alternates: { canonical: path, types: { "application/rss+xml": "/feed.xml" } },
    robots: noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      title: pageTitle,
      description,
      url: path,
      siteName,
      type,
      images: [cmsOgImageUrl ? { url: cmsOgImageUrl } : DEFAULT_SOCIAL_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images: [cmsOgImageUrl ?? DEFAULT_SOCIAL_IMAGE],
    },
  };
}
