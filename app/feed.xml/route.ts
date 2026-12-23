import { getPortfolioItems, getPosts } from "@/lib/cms/queries";
import { renderFeed } from "@/lib/seo/feed";

export async function GET() {
  const [posts, projects] = await Promise.all([getPosts(), getPortfolioItems()]);
  return new Response(renderFeed([...(posts ?? []), ...(projects ?? [])]), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=60",
      "X-Robots-Tag": "noindex",
    },
  });
}
