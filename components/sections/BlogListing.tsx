import Link from "next/link";
import { ArrowUpRight, Rss } from "lucide-react";

import { Container } from "@/components/ui/Container";
import { formatPublishedAt } from "@/lib/cms/publication";
import type { Post } from "@/lib/cms/types";
import { PageOpeningHero } from "./PageOpeningHero";

type BlogListingProps = {
  posts: Post[];
};

export function BlogListing({ posts }: BlogListingProps) {
  const ordered = [...posts].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );

  return (
    <>
      <PageOpeningHero
        id="blog-hero"
        title={<>Studio <span className="hand">blog.</span></>}
        ariaLabel="Blog"
        illustration="journal"
        description="Studio news, game development stories, and notes from our team."
      >
        <a href="/feed.xml" className="studio-link mt-3">
          <Rss aria-hidden size={18} /> Subscribe via RSS
        </a>
      </PageOpeningHero>
      <section className="studio-news studio-shelf pb-16 md:pb-24">
        <Container>
          {ordered.length > 0 ? (
            <ol className="divide-y-2 divide-dashed divide-[var(--border-default)]">
              {ordered.map((post) => {
                const dateLabel = formatPublishedAt(post.publishedAt);
                const href = `/blog/${post.slug.current}`;

                return (
                  <li key={post.slug.current}>
                    <Link
                      href={href}
                      className="group flex items-start justify-between gap-4 sm:items-center sm:gap-8"
                    >
                      <div className="wrap-anywhere">
                        {dateLabel ? (
                          <time dateTime={post.publishedAt} className="mb-2 block text-sm">
                            {dateLabel}
                          </time>
                        ) : null}
                        <h2 className="max-w-[40ch] text-[var(--text-primary)]">
                          {post.title}
                        </h2>
                        {post.seo.description ? (
                          <p className="mt-2 max-w-[65ch] leading-relaxed text-[var(--text-secondary)]">
                            {post.seo.description}
                          </p>
                        ) : null}
                      </div>
                      <ArrowUpRight
                        aria-hidden
                        className="size-9 shrink-0 rounded-full bg-[var(--bg-secondary)] p-2 text-sakura-ink transition-colors group-hover:bg-sakura group-hover:text-white group-focus-visible:bg-sakura group-focus-visible:text-white sm:size-14 sm:p-3"
                      />
                    </Link>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="mt-10 text-base text-[var(--text-secondary)]">
              Posts coming soon.
            </p>
          )}
        </Container>
      </section>
    </>
  );
}
