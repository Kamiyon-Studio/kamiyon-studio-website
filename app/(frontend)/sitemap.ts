import { getLegalPage } from "@/lib/cms/legal-page";
import { getServicesPage } from "@/lib/cms/services-page";
import { getListingPage } from "@/lib/cms/listing-page";
import type { MetadataRoute } from "next";

import {
  getAboutPage,
  getContactPage,
  getHomePage,
  getPortfolioItems,
  getPosts,
  getServices,
} from "@/lib/cms/queries";
import { buildPublicSitemapEntries } from "@/lib/seo/sitemap-entries";
import { isCrawlableProduction, SITE_URL } from "@/lib/seo/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isCrawlableProduction(SITE_URL, process.env.APP_ENV)) return [];
  const [services, portfolioItems, posts, home, about, contact, games, work, news, allServices, privacy, terms] = await Promise.all([
    getServices(),
    getPortfolioItems(),
    getPosts(),
    getHomePage(),
    getAboutPage(),
    getContactPage(),
    getListingPage("gamesPage"), getListingPage("portfolioPage"), getListingPage("blogPage"),
    getServicesPage(), getLegalPage("privacyPage"), getLegalPage("termsPage"),
  ]);

  return buildPublicSitemapEntries({
    siteUrl: SITE_URL,
    services: services ?? [],
    portfolioItems: portfolioItems ?? [],
    posts: posts ?? [],
    excludedPages: Object.entries({ "/": home, "/about": about, "/contact": contact, "/games": games, "/portfolio": work, "/blog": news, "/services": allServices, "/privacy": privacy, "/terms": terms })
      .filter(([, page]) => !page || page.seo.noIndex)
      .map(([path]) => path),
    appEnv: process.env.APP_ENV,
  });
}
