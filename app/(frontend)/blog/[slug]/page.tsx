import { serializeJsonLd } from "@/lib/seo/serialize-jsonld";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Container } from "@/components/ui/Container";
import { PortableText } from "@/components/ui/PortableText";
import {
  canUseDemoContent,
  postsFallback,
  resolveWithFallback,
} from "@/lib/cms/fallbacks";
import { getPostBySlug, getPosts } from "@/lib/cms/queries";
import { formatPublishedAt } from "@/lib/cms/publication";
import type { Post } from "@/lib/cms/types";
import { getBlogPostingJsonLd } from "@/lib/seo/blog-posting-jsonld";
import { getBreadcrumbJsonLd } from "@/lib/seo/breadcrumb-jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

function resolvePost(slug: string, cmsPost: Post | null): Post | null {
  if (cmsPost) {
    return cmsPost;
  }

  return canUseDemoContent()
    ? (postsFallback.find((post) => post.slug.current === slug) ?? null)
    : null;
}

export async function generateStaticParams() {
  const posts = resolveWithFallback(await getPosts(), postsFallback);
  return posts.map((post) => ({ slug: post.slug.current }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = resolvePost(slug, await getPostBySlug(slug));

  if (!post) {
    return buildPageMetadata({
      title: "Post not found",
      description: "This blog post could not be found.",
      path: `/blog/${slug}`,
    });
  }

  return buildPageMetadata({
    title: post.seo.title || post.title,
    description: post.seo.description,
    path: `/blog/${post.slug.current}`,
    ogImage: post.seo.ogImage ?? post.featuredImage,
    noIndex: post.seo.noIndex,
    type: "article",
  });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = resolvePost(slug, await getPostBySlug(slug));

  if (!post) {
    notFound();
  }

  const dateLabel = formatPublishedAt(post.publishedAt);
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", href: "/" },
    { name: "Blog", href: "/blog" },
    { name: post.title, href: `/blog/${post.slug.current}` },
  ]);
  const blogPostingJsonLd = getBlogPostingJsonLd(post);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(blogPostingJsonLd) }}
      />
      <article className="bg-[var(--bg-primary)] pb-16 md:pb-24">
        <Container>
          <div className="mx-auto max-w-[72ch]">
            <header className="studio-page-intro">
              <h1 className="studio-page-title">{post.title}</h1>
              {dateLabel ? (
                <time
                  dateTime={post.publishedAt}
                  className="mt-6 block text-sm text-[var(--text-muted)]"
                >
                  {dateLabel}
                </time>
              ) : null}

              {post.authors.length > 0 ? (
                <p className="mt-3 text-sm text-[var(--text-secondary)]">
                  {post.authors.map((author) => author.name).filter(Boolean).join(", ")}
                </p>
              ) : null}
            </header>
            <div className="mt-10">
              <PortableText blocks={post.body} />
            </div>
            <nav aria-label="More from the studio" className="mt-12 flex flex-wrap gap-x-8 border-t border-[var(--border-default)] pt-4 text-sakura-ink">
              <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href="/blog">All studio news</Link>
              <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href="/portfolio">Explore our projects</Link>
            </nav>
          </div>
        </Container>
      </article>
    </>
  );
}
