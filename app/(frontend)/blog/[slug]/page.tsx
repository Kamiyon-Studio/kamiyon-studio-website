import { serializeJsonLd } from "@/lib/seo/serialize-jsonld";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";

import { Container } from "@/components/ui/Container";
import { PortableText } from "@/components/ui/PortableText";
import {
  canUseDemoContent,
  postsFallback,
  resolveWithFallback,
} from "@/lib/cms/fallbacks";
import { getPostBySlug, getPosts } from "@/lib/cms/queries";
import { editorLink } from "@/lib/cms/editor-link";
import { formatPublishedAt, postNavigationDefaults } from "@/lib/cms/publication";
import type { Post } from "@/lib/cms/types";
import { getBlogPostingJsonLd } from "@/lib/seo/blog-posting-jsonld";
import { getBreadcrumbJsonLd } from "@/lib/seo/breadcrumb-jsonld";
import { buildSitePageMetadata as buildPageMetadata } from "@/lib/site-settings/metadata";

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
  const navigation = { ...postNavigationDefaults, ...post };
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
      <article className="studio-post pb-16 md:pb-24">
        <Container>
          <header className="studio-page-intro">
            <h1 className="studio-page-title">{post.title}</h1>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm font-semibold text-[var(--text-secondary)]">
              {post.authors.length > 0 ? (
                <span>{post.authors.map((author) => author.name).filter(Boolean).join(", ")}</span>
              ) : null}
              {dateLabel ? (
                <time dateTime={post.publishedAt} className="text-sakura-ink">
                  {dateLabel}
                </time>
              ) : null}
            </div>
          </header>
          <div className="mx-auto max-w-2xl wrap-anywhere">
            <PortableText blocks={post.body} />
            <nav aria-label={navigation.navigationLabel} className="mt-12 flex flex-wrap justify-between gap-x-8 border-t-2 border-dashed border-[var(--border-default)] pt-4">
              <Link className="studio-link" href={editorLink(navigation.backHref, postNavigationDefaults.backHref)}>
                <ArrowLeft aria-hidden size={18} /> {navigation.backLabel}
              </Link>
              <Link className="studio-link" href={editorLink(navigation.projectsHref, postNavigationDefaults.projectsHref)}>
                {navigation.projectsLabel} <ArrowUpRight aria-hidden size={18} />
              </Link>
            </nav>
          </div>
        </Container>
      </article>
    </>
  );
}
