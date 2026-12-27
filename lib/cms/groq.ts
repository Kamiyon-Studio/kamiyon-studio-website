import { defineQuery } from "next-sanity";
import { cardProjection } from "./page-cards";

import { SERVICE_CATEGORIES } from "./taxonomies";

const r2AssetProjection = /* groq */ `{
  url,
  key,
  alt,
  caption,
  _key
}`;

const seoProjection = /* groq */ `{
  title,
  description,
  noIndex,
  ogImage ${r2AssetProjection}
}`;

const teamMemberProjection = /* groq */ `{
  _type,
  name,
  role,
  bio,
  photo ${r2AssetProjection},
  socialLinks[]{ platform, url, label, isPlaceholder },
  order,
  isPlaceholder
}`;

export const siteSettingsQuery = defineQuery(/* groq */ `
  *[_type == "siteSettings" && _id == "siteSettings"][0]{
    _type,
    siteName,
    tagline,
    publicEmail,
    headerLogo ${r2AssetProjection},
    footerLogo ${r2AssetProjection},
    headerLinks[]{ label, href },
    headerCta{ label, href },
    menuLinks[]{ label, href },
    menuCta{ label, href },
    footerLinks[]{ label, href },
    footerCta{ label, href },
    footerLegalLinks[]{ label, href },
    socialLinks[]{ platform, url, label, isPlaceholder },
    defaultSeo ${seoProjection},
    globalCtas[]{ label, href, variant },
    footerText,
    footerMarqueeKeywords,
    footerCtaHeading,
    footerSecondaryCtaLabel,
    footerSecondaryCtaHref,
    footerCopyrightSuffix,
    footerLocationPrefix,
    footerLocation
  }
`);

const partnerProjection = /* groq */ `{
  _id,
  _type,
  label,
  slug,
  order,
  logo ${r2AssetProjection},
  isPlaceholder
}`;

const portfolioProjection = /* groq */ `{
  detailLabels,
  _id,
  _type,
  title,
  slug,
  projectType,
  clientName,
  industry,
  serviceType,
  status,
  developmentPeriod,
  shortDescription,
  positioning,
  challenge,
  solution,
  impact,
  lessonsLearned,
  creativeDirection,
  process,
  narrative,
  technicalDevelopment{
    engine,
    platforms,
    input,
    origin,
    systems,
    body
  },
  gameplay{
    mechanics,
    dualStateTable{
      leftLabel,
      rightLabel,
      rows[]{ _key, aspect, left, right }
    },
    controls[]{ _key, input, action }
  },
  credits[]{
    _key,
    name,
    role,
    person->{ _id, name }
  },
  recognition[]{ _key, title, organization, year, url, note },
  videos[]{ _key, url, title },
  externalLinks[]{ _key, label, url, kind },
  coverImage ${r2AssetProjection},
  gallery[] ${r2AssetProjection},
  featured,
  isPlaceholder,
  publishedAt,
  seo ${seoProjection}
}`;

const awardProjection = /* groq */ `{
  _id,
  _type,
  title,
  label,
  organization,
  year,
  order,
  isPlaceholder,
  placeholderLabel
}`;

const testimonialProjection = /* groq */ `{
  _id,
  _type,
  quote,
  name,
  role,
  photo ${r2AssetProjection},
  order
}`;

const serviceProjection = /* groq */ `{
  _type,
  title,
  slug,
  tagline,
  summary,
  body,
  capabilities,
  sticker ${r2AssetProjection},
  cardAction{ label, href },
  primaryAction{ label, href },
  secondaryAction{ label, href },
  workHeading,
  showBody,
  capabilitiesHeading,
  galleryHeading,
  galleryIntro,
  showGallery,
  gallery[]{ _key, title, type, description, image ${r2AssetProjection} },
  order,
  isPlaceholder,
  seo ${seoProjection}
}`;

export const homePageQuery = defineQuery(/* groq */ `
  *[_type == "homePage" && _id == "homePage"][0]{
    _type,
    title,
    presentation,
    ${cardProjection},
    "linkedProjects": cards[defined(project._ref) && (!defined(project->publishedAt) || dateTime(project->publishedAt) <= dateTime(now()))].project-> ${portfolioProjection},
    partners[]-> ${partnerProjection},
    portfolioItems[!defined(@->publishedAt) || dateTime(@->publishedAt) <= dateTime(now())]-> ${portfolioProjection},
    awards[]-> ${awardProjection},
    testimonials[]-> ${testimonialProjection},
    services[]-> ${serviceProjection},
    contactCta{ title, body, ctaLabel, ctaHref },
    seo ${seoProjection}
  }
`);

export const aboutPageQuery = defineQuery(/* groq */ `
  *[_type == "aboutPage" && _id == "aboutPage"][0]{
    _type,
    title,
    titleAccent,
    heroImage ${r2AssetProjection},
    storyLabel, storyHref, timelineLabel, timelineHref, teamLabel, teamHref,
    storyHeading, teamHeading, profileLabel,
    storySections[]{ title, body },
    timelineHeading,
    timelineSummary,
    timelineLabels{ emptyMessage, rosterHeading, rosterEmpty, plannedLabel, expandLabel, collapseLabel },
    timelineEntries[]{
      _key,
      entryType,
      year,
      dateLabel,
      date,
      title,
      body,
      images[] ${r2AssetProjection},
      image ${r2AssetProjection},
      teamMember->{ _id, name, role, photo ${r2AssetProjection} }
    },
    mission,
    vision,
    motto,
    values[]{ name, description },
    cultureSummary,
    teamIntro,
    seo ${seoProjection}
  }
`);

export const contactPageQuery = defineQuery(/* groq */ `
  *[_type == "contactPage" && _id == "contactPage"][0]{
    _type,
    headline,
    headlineAccent,
    intro,
    formLabel, formHref, formNote,
    privacyLabel, privacyHref,
    faqLabel, faqHref, faqHeading, faqAccent, unavailableLabel,
    channels[]{ type, label, value, isPlaceholder },
    ctaNote,
    faq[]{ question, answer },
    seo ${seoProjection}
  }
`);

export const teamMembersQuery = defineQuery(/* groq */ `
  *[_type == "teamMember"] | order(order asc) {
    _type,
    _id,
    name,
    role,
    bio,
    photo ${r2AssetProjection},
    inkPortrait ${r2AssetProjection},
    usePhoto,
    socialLinks[]{ platform, url, label, isPlaceholder },
    order,
    isPlaceholder
  }
`);

/** Gate 0 / ADR-016 — derived from SERVICE_CATEGORIES (single source of truth). */
const CANONICAL_SERVICE_SLUGS_GROQ = JSON.stringify(
  SERVICE_CATEGORIES.map((c) => c.value),
);

export const servicesQuery = defineQuery(/* groq */ `
  *[_type == "service" && slug.current in ${CANONICAL_SERVICE_SLUGS_GROQ}] | order(order asc) ${serviceProjection}
`);

export const serviceBySlugQuery = defineQuery(/* groq */ `
  *[_type == "service" && slug.current == $slug && slug.current in ${CANONICAL_SERVICE_SLUGS_GROQ}][0] ${serviceProjection}
`);

export const productsQuery = defineQuery(/* groq */ `
  *[_type == "product"] | order(order asc) {
    _type,
    title,
    slug,
    tagline,
    genre,
    status,
    developmentStatus,
    overview,
    goals,
    features,
    platforms,
    media[]{
      _key,
      type,
      asset ${r2AssetProjection},
      alt,
      caption
    },
    trailerUrl,
    isPlaceholder,
    order,
    seo ${seoProjection}
  }
`);

export const productBySlugQuery = defineQuery(/* groq */ `
  *[_type == "product" && slug.current == $slug][0]{
    _type,
    title,
    slug,
    tagline,
    genre,
    status,
    developmentStatus,
    overview,
    goals,
    features,
    platforms,
    media[]{
      _key,
      type,
      asset ${r2AssetProjection},
      alt,
      caption
    },
    trailerUrl,
    isPlaceholder,
    order,
    seo ${seoProjection}
  }
`);

export const portfolioItemsQuery = defineQuery(/* groq */ `
  *[_type == "portfolio" && (!defined(publishedAt) || dateTime(publishedAt) <= dateTime(now()))] | order(coalesce(publishedAt, _createdAt) desc) ${portfolioProjection}
`);

export const portfolioItemBySlugQuery = defineQuery(/* groq */ `
  *[_type == "portfolio" && slug.current == $slug && (!defined(publishedAt) || dateTime(publishedAt) <= dateTime(now()))][0] ${portfolioProjection}
`);

export const communityItemsQuery = defineQuery(/* groq */ `
  *[_type == "communityItem"] | order(coalesce(date, _createdAt) desc) {
    _type,
    title,
    slug,
    type,
    summary,
    body,
    date,
    location,
    coverImage ${r2AssetProjection},
    externalUrl,
    isPlaceholder,
    seo ${seoProjection}
  }
`);

export const partnersQuery = defineQuery(/* groq */ `
  *[_type == "partner"] | order(order asc) {
    _id,
    _type,
    label,
    slug,
    order,
    logo ${r2AssetProjection},
    isPlaceholder
  }
`);

export const awardsQuery = defineQuery(/* groq */ `
  *[_type == "award"] | order(order asc) ${awardProjection}
`);

const postProjection = /* groq */ `{
    _id,
    isPlaceholder,
    _type,
    title,
    slug,
    authors[]-> ${teamMemberProjection},
    featuredImage ${r2AssetProjection},
    navigationLabel, backLabel, backHref, projectsLabel, projectsHref,
    body,
    seo ${seoProjection},
    publishedAt,
    updatedAt
  }`;

export const postsQuery = defineQuery(/* groq */ `
  *[_type == "post" && dateTime(publishedAt) <= dateTime(now())] | order(publishedAt desc) ${postProjection}
`);

export const postBySlugQuery = defineQuery(/* groq */ `
  *[_type == "post" && slug.current == $slug && dateTime(publishedAt) <= dateTime(now())][0] ${postProjection}
`);

export const announcementQuery = defineQuery(/* groq */ `
  *[_id == $id && _type in ["post", "portfolio"] && shareOnSocial == true
    && dateTime(publishedAt) <= dateTime(now())][0]{
      _id, _type, title, slug, publishedAt, isPlaceholder, shareOnSocial, socialCaption,
      seo { description, noIndex }, "body": body[0..0]
    }
`);
