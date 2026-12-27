import type { Metadata } from "next";

import { BlogListing } from "@/components/sections/BlogListing";
import { postsFallback, resolveWithFallback } from "@/lib/cms/fallbacks";
import { getPosts } from "@/lib/cms/queries";
import { buildSitePageMetadata } from "@/lib/site-settings/metadata";
import { getListingPage } from "@/lib/cms/listing-page";

export async function generateMetadata(): Promise<Metadata> {
  const {seo} = await getListingPage("blogPage");
  return buildSitePageMetadata({...seo, path: "/blog"});
}

export default async function BlogPage() {
  const page = await getListingPage("blogPage");
  const posts = resolveWithFallback(await getPosts(), postsFallback);

  return <BlogListing page={page} posts={posts} />;
}
