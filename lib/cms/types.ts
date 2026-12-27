import type { aboutDefaults, contactDefaults, timelineDefaults } from "./people-pages";
import type { postNavigationDefaults } from "./publication";

/** Shared primitives */

export type CtaVariant = "primary" | "secondary" | "ghost";

export type Slug = {
  current: string;
};

export type CmsImage = {
  _key?: string;
  /** Public CDN URL when resolved from Sanity `r2Asset`. */
  url?: string;
  /** R2 object key used with `getMediaUrl` when `url` is absent. */
  key?: string;
  alt?: string | null;
  caption?: string | null;
};

export type PortableTextBlock = {
  _key?: string;
  _type: "block";
  style?: string;
  listItem?: "bullet" | "number";
  level?: number;
  children: Array<{
    _type: "span";
    text: string;
    marks?: string[];
  }>;
  markDefs?: Array<Record<string, unknown>>;
};

/** Blog portable-text image block (`blogBody` inlineImage). */
export type PortableTextInlineImage = {
  _key?: string;
  _type: "inlineImage";
  asset?: CmsImage;
};

export type BlogBodyBlock = PortableTextBlock | PortableTextInlineImage;

/** Spec 02 — seoMetadata, cta, socialLink */

export type SeoMetadata = {
  title: string;
  description: string;
  ogImage?: CmsImage;
  noIndex?: boolean;
};

export type Cta = {
  label: string;
  href: string;
  variant?: CtaVariant;
};

export type SocialPlatform =
  | "facebook"
  | "linkedin"
  | "email"
  | "itch"
  | "youtube"
  | "x"
  | "instagram"
  | "tiktok"
  | "github";

export type SocialLink = {
  platform: SocialPlatform;
  url: string;
  label: string;
  isPlaceholder?: boolean;
};

/** Spec 02 — siteSettings (singleton) */

export type SiteSettings = {
  _type: "siteSettings";
  siteName: string;
  tagline: string;
  publicEmail?: string;
  headerLogo?: CmsImage;
  footerLogo?: CmsImage;
  headerLinks?: Cta[];
  headerCta?: Cta;
  menuLinks?: Cta[];
  menuCta?: Cta;
  footerLinks?: Cta[];
  footerCta?: Cta;
  footerLegalLinks?: Cta[];
  socialLinks: SocialLink[];
  defaultSeo: SeoMetadata;
  globalCtas: Cta[];
  footerText?: string;
  footerMarqueeKeywords?: string[];
  footerCtaHeading?: string;
  footerSecondaryCtaLabel?: string;
  footerSecondaryCtaHref?: string;
  footerCopyrightSuffix?: string;
  footerLocationPrefix?: string;
  footerLocation?: string;
};

/**
 * @deprecated Legacy home block shapes — UI may still import until HomeWire (L3).
 * Home singleton no longer stores blocks; see HomePage named fields.
 */
export type HomeHero = {
  _type: "hero";
  headline: string;
  subheadline: string;
  ctaLabel: string;
  ctaHref: string;
  image?: CmsImage;
};

/** @deprecated See HomeHero. */
export type HomeMission = {
  _type: "mission";
  title: string;
  body: string;
};

/** @deprecated See HomeHero. */
export type HomeFeaturedWork = {
  _type: "featuredWork";
  title: string;
  body: string;
  featuredProductSlugs: string[];
  featuredCaseStudySlugs: string[];
};

/** @deprecated See HomeHero. */
export type HomeHighlight = {
  _key?: string;
  title: string;
  description: string;
  icon?: string;
};

/** @deprecated See HomeHero. */
export type HomeHighlights = {
  _type: "highlights";
  title: string;
  items: HomeHighlight[];
};

/** @deprecated Prefer HomeContactCta on HomePage. */
export type HomeCtaBanner = {
  _type: "ctaBanner";
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
};

/** @deprecated HomePage no longer uses a block array. */
export type HomeBlock =
  | HomeHero
  | HomeMission
  | HomeFeaturedWork
  | HomeHighlights
  | HomeCtaBanner;

/** Home contact CTA (former ctaBanner fields). */
export type HomeContactCta = {
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
};

/** Spec 03 — homePage named fields (not a block renderer) */
export type HomePage = {
  presentation?: Partial<typeof import("./page-copy").homeCopy>;
  cards?: import("./page-cards").PageCard[];
  _type: "homePage";
  title: string;
  partners: Partner[];
  portfolioItems: Portfolio[];
  awards: Award[];
  testimonials: Testimonial[];
  services: Service[];
  contactCta: HomeContactCta;
  seo: SeoMetadata;
};

/** Spec 03 — aboutPage embedded objects */

export type StorySection = {
  title: string;
  body: string;
};

export type CoreValue = {
  name: string;
  description: string;
};

/** Resolved team member for a timeline join entry (aside roster cell). */
export type CmsTimelineRosterMember = {
  id: string; // teamMember _id, or name-derived slug fallback
  name: string;
  role: string;
  photo?: CmsImage;
};

/**
 * CMS story timeline entry.
 * Maps to UI `TimelineEntryV2` via `toTimelineEntries` on the About page.
 * Contract: key, entryType, year (YYYY), dateLabel, optional date (ISO), title, body,
 * images (always length >= 1 post-map), optional teamMember for teamJoin.
 */
export type StoryTimelineEntry = {
  key: string;
  entryType: "news" | "teamJoin";
  year: string;
  dateLabel: string;
  date?: string;
  title: string;
  body: string;
  images: CmsImage[];
  teamMember?: CmsTimelineRosterMember;
};

export type AboutPage = Partial<typeof aboutDefaults> & {
  _type: "aboutPage";
  title: string;
  heroImage?: CmsImage;
  timelineLabels?: typeof timelineDefaults;
  storySections: StorySection[];
  timelineHeading: string;
  timelineSummary: string;
  timelineEntries: StoryTimelineEntry[];
  mission: string;
  vision: string;
  motto: string;
  values: CoreValue[];
  cultureSummary: string;
  teamIntro?: string;
  seo: SeoMetadata;
};

/** Spec 03 — contactPage embedded objects */

export type ContactChannel = {
  type: SocialPlatform;
  label: string;
  value: string;
  isPlaceholder?: boolean;
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type ContactPage = Partial<typeof contactDefaults> & {
  _type: "contactPage";
  headline: string;
  intro: string;
  channels: ContactChannel[];
  ctaNote?: string;
  faq: FaqItem[];
  seo: SeoMetadata;
};

/** Spec 04 — teamMember */

export type TeamMember = {
  _type: "teamMember";
  /** Sanity document id — stable, unique React key (names can collide). */
  _id?: string;
  name: string;
  role: string;
  bio: string;
  photo?: CmsImage;
  inkPortrait?: CmsImage;
  usePhoto?: boolean;
  socialLinks: SocialLink[];
  order: number;
  isPlaceholder: boolean;
};

/** Spec 04 — serviceCategory (deprecated Gate 0; flat five services) */

/** @deprecated Gate 0 — categories removed from public IA / seed; kept for WS-A/D transition. */
export type ServiceCategory = {
  _type: "serviceCategory";
  title: string;
  slug: Slug;
  description: string;
  order: number;
};

export type ServiceSample = {
  _key?: string;
  title: string;
  type: string;
  description: string;
  image?: CmsImage;
};

export type Service = {
  _type: "service";
  title: string;
  slug: Slug;
  tagline: string;
  summary: string;
  body: PortableTextBlock[];
  capabilities: string[];
  sticker?: CmsImage;
  cardAction?: Cta;
  primaryAction?: Cta;
  secondaryAction?: Cta;
  workHeading?: string;
  showBody?: boolean;
  capabilitiesHeading?: string;
  galleryHeading?: string;
  galleryIntro?: string;
  showGallery?: boolean;
  gallery?: ServiceSample[];
  order: number;
  isPlaceholder: boolean;
  seo: SeoMetadata;
};

/** Spec 05 — productMedia, product */

export type ProductStatus = "original-ip";

export type ProductDevelopmentStatus =
  | "in-development"
  | "prototype"
  | "released"
  | "tbd";

export type ProductMedia = {
  _key?: string;
  type: "image" | "video";
  asset?: CmsImage;
  alt?: string | null;
  caption?: string | null;
};

export type Product = {
  _type: "product";
  title: string;
  slug: Slug;
  tagline: string;
  genre: string;
  status: ProductStatus;
  developmentStatus: ProductDevelopmentStatus;
  overview: string;
  goals: string[];
  features: string[];
  platforms: string[];
  media: ProductMedia[];
  trailerUrl?: string;
  isPlaceholder: boolean;
  order: number;
  seo: SeoMetadata;
};

/** Spec 05 — portfolio (replaces caseStudy) */

export type PortfolioProjectType = "original-ip" | "client-work";

export type PortfolioStatus =
  | "prototype"
  | "in-development"
  | "released"
  | "archived";

export type PortfolioLinkKind =
  | "website"
  | "trailer"
  | "store"
  | "press"
  | "source"
  | "other";

export type PortfolioCredit = {
  _key?: string;
  name: string;
  role: string;
  /** Optional About-roster person. Project role lives on this credit, not on teamMember. */
  person?: {
    id: string;
    name: string;
  };
};

export type PortfolioRecognition = {
  _key?: string;
  title: string;
  organization: string;
  year: string;
  url?: string;
  note?: string;
};

export type PortfolioGameplayDualStateRow = {
  _key?: string;
  aspect: string;
  left: string;
  right: string;
};

export type PortfolioGameplay = {
  mechanics?: PortableTextBlock[];
  dualStateTable?: {
    leftLabel: string;
    rightLabel: string;
    rows: PortfolioGameplayDualStateRow[];
  };
  controls: Array<{
    _key?: string;
    input: string;
    action: string;
  }>;
};

export type PortfolioTechnicalDevelopment = {
  engine?: string;
  platforms?: string;
  input?: string;
  origin?: string;
  systems: string[];
  body?: PortableTextBlock[];
};

export type PortfolioVideo = {
  _key?: string;
  url: string;
  title?: string;
};

export type PortfolioExternalLink = {
  _key?: string;
  label: string;
  url: string;
  kind: PortfolioLinkKind;
};

type Publication = {
  _id?: string;
  shareOnSocial?: boolean;
  socialCaption?: string;
};

export type Portfolio = Publication & {
  _type: "portfolio";
  detailLabels?: import("../portfolio/detail-labels").ProjectDetailLabels;
  title: string;
  slug: Slug;
  /** Required. Mapper defaults missing docs to `client-work`. */
  projectType: PortfolioProjectType;
  clientName: string;
  industry: string;
  /** Service category value from SERVICE_CATEGORIES. */
  serviceType: string;
  status?: PortfolioStatus;
  developmentPeriod?: string;
  /** Required for cards/listing. Mapper falls back to `challenge` when missing. */
  shortDescription: string;
  /** Optional case-study hero one-liner. */
  positioning?: string;
  challenge: string;
  solution: string;
  impact: string;
  lessonsLearned?: string;
  creativeDirection?: PortableTextBlock[];
  process?: PortableTextBlock[];
  narrative?: PortableTextBlock[];
  technicalDevelopment?: PortfolioTechnicalDevelopment;
  gameplay?: PortfolioGameplay;
  credits: PortfolioCredit[];
  recognition: PortfolioRecognition[];
  videos: PortfolioVideo[];
  externalLinks: PortfolioExternalLink[];
  coverImage?: CmsImage;
  gallery: CmsImage[];
  featured: boolean;
  isPlaceholder: boolean;
  publishedAt?: string;
  seo: SeoMetadata;
};

/** @deprecated Use Portfolio — kept for transitional UI prop aliases. */
export type CaseStudy = Portfolio;

/** Spec 05 — partner (home marquee) */

export type Partner = {
  _type: "partner";
  /** Marquee key: slug.current, else document `_id`. */
  id: string;
  label: string;
  slug: Slug;
  order: number;
  /** Logo/icon only — home marquee displays without links. */
  logo?: CmsImage;
  isPlaceholder: boolean;
};

/** testimonial — home social-proof marquee */

export type Testimonial = {
  _type: "testimonial";
  /** Marquee key: document `_id`, else a name-derived slug. */
  id: string;
  quote: string;
  name: string;
  role?: string;
  photo?: CmsImage;
  order: number;
};

/** award — home recognition laurels */

export type Award = {
  _type: "award";
  /** Grid key: document `_id`, else a title-derived slug. */
  id: string;
  title: string;
  /** Recognition tier eyebrow, e.g. "Winner". */
  label?: string;
  /** Awarding festival, publication, or institution. */
  organization?: string;
  year?: string;
  order: number;
  isPlaceholder: boolean;
  /** Badge copy when `isPlaceholder` — CMS field, default "Placeholder". */
  placeholderLabel?: string;
};

/** Spec 05 — communityItem */

export type CommunityItemType =
  | "workshop"
  | "hackathon"
  | "game-jam"
  | "speaking"
  | "education"
  | "partnership"
  | "other";

export type CommunityItem = {
  _type: "communityItem";
  title: string;
  slug: Slug;
  type: CommunityItemType;
  summary: string;
  body: PortableTextBlock[];
  date?: string;
  location?: string;
  coverImage?: CmsImage;
  externalUrl?: string;
  isPlaceholder: boolean;
  seo: SeoMetadata;
};

/** Spec 07 — blog */

/** @deprecated Archived — posts now reference teamMember authors. */
export type Author = {
  _type: "author";
  name: string;
  slug: Slug;
  bio?: string;
  avatar?: CmsImage;
};

/** Blog taxonomy title/slug shape (titles looked up from POST_CATEGORIES). */
export type BlogCategory = {
  title: string;
  slug: Slug;
};

/** Blog tag title/slug shape (titles looked up from POST_TAGS). */
export type BlogTag = {
  title: string;
  slug: Slug;
};

export type Post = Publication & Partial<typeof postNavigationDefaults> & {
  _type: "post";
  title: string;
  slug: Slug;
  authors: TeamMember[];
  featuredImage?: CmsImage;
  body: BlogBodyBlock[];
  seo: SeoMetadata;
  publishedAt: string;
  updatedAt?: string;
};
