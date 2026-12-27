import {listingDefaults} from "@/lib/cms/page-copy";
import {externalTarget} from "@/lib/cms/editor-link";
import type { CmsImage } from "@/lib/cms/types";
import {OpeningImage} from "./OpeningImage";
import Link from "next/link";
import { ArrowUpRight, Rss } from "lucide-react";

import { Container } from "@/components/ui/Container";
import { formatPublishedAt } from "@/lib/cms/publication";
import type { Post } from "@/lib/cms/types";
import { PageOpeningHero } from "./PageOpeningHero";

type BlogListingProps = {
  page?: typeof listingDefaults.blogPage & {illustration?:CmsImage;};
  posts: Post[];
};

export function BlogListing({ page = listingDefaults.blogPage, posts }: BlogListingProps) {
  const ordered = [...posts].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );

  return (
    <>
      <PageOpeningHero
        id="blog-hero"
        title={<>{page.title} <span className="hand">{page.accent}</span></>}
        ariaLabel="Blog"
        illustration={page.illustration ? <OpeningImage image={page.illustration}/> : "journal"}
        description={page.description}
      >
        <a href={page.action.href} {...externalTarget(page.action.href)} className="studio-link mt-3">
          <Rss aria-hidden size={18} /> {page.action.label}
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
              {page.empty}
            </p>
          )}
        </Container>
      </section>
    </>
  );
}
