import { cache } from "react";
import { resolveWithFallback, siteSettingsFallback } from "@/lib/cms/fallbacks";
import { getSiteSettings } from "@/lib/cms/queries";
import type { SiteSettings } from "@/lib/cms/types";

export const getSiteSettingsContent = cache(async (): Promise<SiteSettings> => {
  return resolveWithFallback(await getSiteSettings(), siteSettingsFallback);
});
