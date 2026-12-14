import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { formatPublishedAt } from "@/lib/cms/publication";
import type { Post } from "@/lib/cms/types";

type BlogListingProps = {
  posts: Post[];
};

export function BlogListing({ posts }: BlogListingProps) {
  const ordered = [...posts].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );

  return (
    <section className="bg-[var(--bg-primary)] pb-16 md:pb-24">
      <Container>
        <header className="studio-page-intro">
          <h1 className="studio-page-title">
            Blog
          </h1>
          <p className="studio-lead mt-6">
            Studio news, game development stories, and notes from our team.
          </p>
          <a href="/feed.xml" className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-sakura-ink underline underline-offset-4">
            Subscribe to projects and news via RSS
          </a>
        </header>

        {ordered.length > 0 ? (
          <ol className="divide-y divide-[var(--border-default)] border-b border-[var(--border-default)]">
            {ordered.map((post) => {
              const dateLabel = formatPublishedAt(post.publishedAt);
              const href = `/blog/${post.slug.current}`;

              return (
                <li key={post.slug.current}>
                  <Link
                    href={href}
                    className="group flex flex-col gap-2 py-6 transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sakura sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
                  >
                    <div>
                      <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] md:text-2xl">
                        {post.title}
                      </h2>
                      {post.seo.description ? (
                        <p className="mt-2 max-w-[65ch] leading-relaxed text-[var(--text-secondary)]">
                          {post.seo.description}
                        </p>
                      ) : null}
                    </div>
                    {dateLabel ? (
                      <time
                        dateTime={post.publishedAt}
                        className="shrink-0 text-sm text-[var(--text-muted)]"
                      >
                        {dateLabel}
                      </time>
                    ) : null}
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
  );
}
