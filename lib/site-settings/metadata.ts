import type { Metadata } from "next";

import { getCmsImageUrl } from "@/lib/cms/image";
import { getSiteSettingsContent } from "@/lib/cms/site-settings-content";
import type { SiteSettings } from "@/lib/cms/types";
import { DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/seo/constants";
import { buildPageMetadata, type BuildPageMetadataOptions } from "@/lib/seo/metadata";

type SitePageMetadataOptions = Omit<BuildPageMetadataOptions, "siteName" | "title" | "description"> & {
  title?: string;
  description?: string;
};

export function siteSeoDefaults(settings: SiteSettings) {
  const siteName = settings.siteName.trim() || SITE_NAME;
  return {
    siteName,
    title: settings.defaultSeo.title.trim() || siteName,
    description: settings.defaultSeo.description.trim() || DEFAULT_DESCRIPTION,
    ogImage: settings.defaultSeo.ogImage,
    noIndex: settings.defaultSeo.noIndex,
  };
}

export async function buildSitePageMetadata(options: SitePageMetadataOptions): Promise<Metadata> {
  const defaults = siteSeoDefaults(await getSiteSettingsContent());
  return buildPageMetadata({
    ...options,
    siteName: defaults.siteName,
    title: options.title?.trim() || defaults.title,
    description: options.description?.trim() || defaults.description,
    ogImage: getCmsImageUrl(options.ogImage) ? options.ogImage : defaults.ogImage,
    noIndex: options.noIndex ?? defaults.noIndex,
  });
}
