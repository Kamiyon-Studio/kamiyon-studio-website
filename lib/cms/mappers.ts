import { mapCards } from "./page-cards";
import { canUseDemoContent } from "./fallbacks/resolve";
import { isSamplePost } from "./fallbacks/posts";
import { originalStoreLinks } from "./fallbacks/project-links";
import { serviceAction } from "./service-defaults";
import { mapProjectDetailLabels } from "../portfolio/detail-labels";
import { PUBLIC_EMAIL } from "@/lib/contact/channels";
import { aboutDefaults, contactDefaults, timelineDefaults } from "./people-pages";
import { postNavigationDefaults } from "./publication";
import { getCmsImageUrl } from "./image";
import { isPublicSlug } from "./public-slug";
import { mapR2AssetToCmsImage, type R2AssetRef } from "./media";
import {
  isPortfolioLinkKind,
  isPortfolioProjectType,
  isPortfolioStatus,
  isServiceCategoryValue,
  SERVICE_CATEGORIES,
} from "./taxonomies";
import type {
  AboutPage,
  Award,
  BlogBodyBlock,
  StoryTimelineEntry,
  CommunityItem,
  ContactPage,
  Cta,
  HomeContactCta,
  HomePage,
  Partner,
  PortableTextBlock,
  Portfolio,
  PortfolioCredit,
  PortfolioExternalLink,
  PortfolioGameplay,
  PortfolioLinkKind,
  PortfolioProjectType,
  PortfolioRecognition,
  PortfolioStatus,
  PortfolioTechnicalDevelopment,
  PortfolioVideo,
  Post,
  Product,
  ProductMedia,
  SeoMetadata,
  Service,
  SiteSettings,
  Slug,
  SocialLink,
  TeamMember,
  Testimonial,
} from "./types";

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asBoolean(value: unknown): boolean {
  return Boolean(value);
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string");
}

function mapSlug(value: unknown): Slug {
  const record = asRecord(value);
  if (record && typeof record.current === "string") {
    return { current: record.current };
  }
  if (typeof value === "string") {
    return { current: value };
  }
  return { current: "" };
}

export function mapSeo(value: unknown): SeoMetadata {
  const source = asRecord(value) ?? {};
  return {
    title: asString(source.title),
    description: asString(source.description),
    ogImage: mapR2AssetToCmsImage(source.ogImage as R2AssetRef | null | undefined),
    noIndex: asBoolean(source.noIndex),
  };
}

function mapSocialLinks(value: unknown): SocialLink[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((item) => {
    const row = asRecord(item) ?? {};
    return {
      platform: row.platform as SocialLink["platform"],
      url: asString(row.url),
      label: asString(row.label),
      isPlaceholder: asBoolean(row.isPlaceholder),
    };
  });
}

function mapSiteLink(value: unknown): Cta | undefined {
  const row = asRecord(value);
  if (!row) return undefined;
  return {
    label: asString(row.label),
    href: asString(row.href),
    variant: row.variant as Cta["variant"],
  };
}

function mapCtas(value: unknown): Cta[] {
  return Array.isArray(value) ? value.map(mapSiteLink).filter((link) => link !== undefined) : [];
}

function isTextBlock(value: unknown): value is PortableTextBlock {
  const block = asRecord(value);
  return block?._type === "block" && Array.isArray(block.children) &&
    block.children.every((child) => {
      const span = asRecord(child);
      return span?._type === "span" && typeof span.text === "string";
    });
}

function mapPortableBody(value: unknown): PortableTextBlock[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter(isTextBlock);
}

export function mapBlogBody(value: unknown): BlogBodyBlock[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((block): BlogBodyBlock | null => {
      const row = asRecord(block);
      if (!row) {
        return null;
      }

      if (isTextBlock(block)) return block;

      if (row._type === "inlineImage") {
        return {
          _type: "inlineImage",
          _key: typeof row._key === "string" ? row._key : undefined,
          asset: mapR2AssetToCmsImage(row.asset as R2AssetRef | null | undefined),
        };
      }

      return null;
    })
    .filter((block): block is BlogBodyBlock => block !== null);
}

function mapContactCta(value: unknown): HomeContactCta {
  const row = asRecord(value) ?? {};
  return {
    title: asString(row.title),
    body: asString(row.body),
    ctaLabel: asString(row.ctaLabel),
    ctaHref: asString(row.ctaHref),
  };
}

function mapOptionalString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function mapHttpUrl(value: unknown): string | undefined {
  const url = mapOptionalString(value)?.trim();
  if (!url) {
    return undefined;
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return url;
    }
  } catch {
    return undefined;
  }

  return undefined;
}

function optionalPortableBody(value: unknown): PortableTextBlock[] | undefined {
  const blocks = mapPortableBody(value).filter((block) =>
    block.children.some((child) => child.text.trim().length > 0),
  );
  return blocks.length > 0 ? blocks : undefined;
}

function mapPortfolioProjectType(value: unknown): PortfolioProjectType {
  return typeof value === "string" && isPortfolioProjectType(value)
    ? value
    : "client-work";
}

function mapPortfolioStatus(value: unknown): PortfolioStatus | undefined {
  return typeof value === "string" && isPortfolioStatus(value) ? value : undefined;
}

function mapPortfolioCredits(value: unknown): PortfolioCredit[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item, index): PortfolioCredit | null => {
      const row = asRecord(item);
      if (!row) {
        return null;
      }

      const name = asString(row.name).trim();
      const role = asString(row.role).trim();
      if (!name && !role) {
        return null;
      }

      const personRow = asRecord(row.person);
      const personId = asString(personRow?._id) || asString(personRow?.id);
      const personName = asString(personRow?.name);
      const person =
        personId || personName
          ? { id: personId, name: personName || name }
          : undefined;

      return {
        _key: typeof row._key === "string" ? row._key : `credit-${index}`,
        name,
        role,
        ...(person ? { person } : {}),
      };
    })
    .filter((credit): credit is PortfolioCredit => credit !== null);
}

function mapPortfolioRecognition(value: unknown): PortfolioRecognition[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item, index): PortfolioRecognition | null => {
      const row = asRecord(item);
      if (!row) {
        return null;
      }

      const title = asString(row.title).trim();
      if (!title) {
        return null;
      }

      return {
        _key: typeof row._key === "string" ? row._key : `recognition-${index}`,
        title,
        organization: asString(row.organization),
        year: asString(row.year),
        url: mapHttpUrl(row.url),
        note: mapOptionalString(row.note),
      };
    })
    .filter((item): item is PortfolioRecognition => item !== null);
}

function mapPortfolioVideos(value: unknown): PortfolioVideo[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item, index): PortfolioVideo | null => {
      const row = asRecord(item);
      const url = mapHttpUrl(row?.url);
      if (!url) {
        return null;
      }

      return {
        _key: typeof row?._key === "string" ? row._key : `video-${index}`,
        url,
        title: mapOptionalString(row?.title),
      };
    })
    .filter((item): item is PortfolioVideo => item !== null);
}

function mapPortfolioExternalLinks(value: unknown): PortfolioExternalLink[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item, index): PortfolioExternalLink | null => {
      const row = asRecord(item);
      const label = asString(row?.label).trim();
      const url = mapHttpUrl(row?.url);
      const kindValue = asString(row?.kind);
      if (!label || !url) {
        return null;
      }

      const kind: PortfolioLinkKind = isPortfolioLinkKind(kindValue)
        ? kindValue
        : "other";

      return {
        _key: typeof row?._key === "string" ? row._key : `link-${index}`,
        label,
        url,
        kind,
      };
    })
    .filter((item): item is PortfolioExternalLink => item !== null);
}

function mapPortfolioGameplay(value: unknown): PortfolioGameplay | undefined {
  const row = asRecord(value);
  if (!row) {
    return undefined;
  }

  const tableRow = asRecord(row.dualStateTable);
  const rows = Array.isArray(tableRow?.rows)
    ? tableRow.rows
        .map((item, index) => {
          const entry = asRecord(item);
          if (!entry) {
            return null;
          }
          return {
            _key: typeof entry._key === "string" ? entry._key : `row-${index}`,
            aspect: asString(entry.aspect),
            left: asString(entry.left),
            right: asString(entry.right),
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null)
    : [];

  const dualStateTable =
    tableRow &&
    (asString(tableRow.leftLabel).trim() ||
      asString(tableRow.rightLabel).trim() ||
      rows.length > 0)
      ? {
          leftLabel: asString(tableRow.leftLabel),
          rightLabel: asString(tableRow.rightLabel),
          rows,
        }
      : undefined;

  const controls = Array.isArray(row.controls)
    ? row.controls
        .map((item, index) => {
          const entry = asRecord(item);
          if (!entry) {
            return null;
          }
          return {
            _key: typeof entry._key === "string" ? entry._key : `control-${index}`,
            input: asString(entry.input),
            action: asString(entry.action),
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null)
    : [];

  const gameplay: PortfolioGameplay = {
    mechanics: optionalPortableBody(row.mechanics),
    ...(dualStateTable ? { dualStateTable } : {}),
    controls,
  };

  if (
    !gameplay.mechanics &&
    !gameplay.dualStateTable &&
    gameplay.controls.length === 0
  ) {
    return undefined;
  }

  return gameplay;
}

function mapPortfolioTechnical(
  value: unknown,
): PortfolioTechnicalDevelopment | undefined {
  const row = asRecord(value);
  if (!row) {
    return undefined;
  }

  const technical: PortfolioTechnicalDevelopment = {
    engine: mapOptionalString(row.engine)?.trim() || undefined,
    platforms: mapOptionalString(row.platforms)?.trim() || undefined,
    input: mapOptionalString(row.input)?.trim() || undefined,
    origin: mapOptionalString(row.origin)?.trim() || undefined,
    systems: asStringArray(row.systems)
      .map((system) => system.trim())
      .filter(Boolean),
    body: optionalPortableBody(row.body),
  };

  if (
    !technical.engine &&
    !technical.platforms &&
    !technical.input &&
    !technical.origin &&
    technical.systems.length === 0 &&
    !technical.body
  ) {
    return undefined;
  }

  return technical;
}

export function mapSiteSettings(doc: unknown): SiteSettings | null {
  const row = asRecord(doc);
  if (!row || typeof row.siteName !== "string" || !row.siteName.trim()) {
    return null;
  }

  return {
    _type: "siteSettings",
    siteName: row.siteName,
    tagline: asString(row.tagline),
    publicEmail: typeof row.publicEmail === "string" ? row.publicEmail : undefined,
    headerLogo: mapR2AssetToCmsImage(asRecord(row.headerLogo)),
    footerLogo: mapR2AssetToCmsImage(asRecord(row.footerLogo)),
    headerLinks: mapCtas(row.headerLinks),
    headerCta: mapSiteLink(row.headerCta),
    menuLinks: mapCtas(row.menuLinks),
    menuCta: mapSiteLink(row.menuCta),
    footerLinks: mapCtas(row.footerLinks),
    footerCta: mapSiteLink(row.footerCta),
    footerLegalLinks: mapCtas(row.footerLegalLinks),
    socialLinks: mapSocialLinks(row.socialLinks),
    defaultSeo: mapSeo(row.defaultSeo),
    globalCtas: mapCtas(row.globalCtas),
    footerText: typeof row.footerText === "string" ? row.footerText : undefined,
    footerMarqueeKeywords: Array.isArray(row.footerMarqueeKeywords)
      ? asStringArray(row.footerMarqueeKeywords)
      : undefined,
    footerCtaHeading: mapOptionalString(row.footerCtaHeading),
    footerSecondaryCtaLabel: mapOptionalString(row.footerSecondaryCtaLabel),
    footerSecondaryCtaHref: mapOptionalString(row.footerSecondaryCtaHref),
    footerCopyrightSuffix: mapOptionalString(row.footerCopyrightSuffix),
    footerLocationPrefix: mapOptionalString(row.footerLocationPrefix),
    footerLocation: mapOptionalString(row.footerLocation),
  };
}

/**
 * Maps home singleton named fields.
 * Empty ref arrays stay [] — never substitute full collections.
 */
export function mapHomePage(doc: unknown): HomePage | null {
  const row = asRecord(doc);
  if (!row || typeof row.title !== "string" || !row.title.trim()) {
    return null;
  }
  if (!asRecord(row.seo)) {
    return null;
  }

  const selected = row.presentation ? row.linkedProjects : row.portfolioItems;
  return {
    _type: "homePage",
    ...(row.presentation ? { presentation: row.presentation as HomePage["presentation"], cards: mapCards(row.cards) ?? [] } : {}),
    title: row.title,
    partners: (Array.isArray(row.partners) ? row.partners : [])
      .map(mapPartner)
      .filter((item): item is Partner => item !== null),
    portfolioItems: (Array.isArray(selected) ? selected : [])
      .map(mapPortfolio)
      .filter((item): item is Portfolio => item !== null),
    awards: (Array.isArray(row.awards) ? row.awards : [])
      .map(mapAward)
      .filter((item): item is Award => item !== null),
    testimonials: (Array.isArray(row.testimonials) ? row.testimonials : [])
      .map(mapTestimonial)
      .filter((item): item is Testimonial => item !== null),
    services: (Array.isArray(row.services) ? row.services : [])
      .map(mapService)
      .filter((item): item is Service => item !== null),
    contactCta: mapContactCta(row.contactCta),
    seo: mapSeo(row.seo),
  };
}

function rosterIdFromName(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "member";
}

function mapTimelineRosterMember(
  value: unknown,
): StoryTimelineEntry["teamMember"] | undefined {
  const row = asRecord(value);
  if (!row) {
    return undefined;
  }

  const name = asString(row.name).trim();
  if (!name) {
    return undefined;
  }

  const id =
    typeof row._id === "string" && row._id.trim()
      ? row._id.trim()
      : rosterIdFromName(name);
  const role = asString(row.role).trim();
  const photo = mapR2AssetToCmsImage(row.photo as R2AssetRef | null | undefined);

  return {
    id,
    name,
    role,
    ...(photo ? { photo } : {}),
  };
}

function mapStoryTimelineEntry(
  value: unknown,
  index: number,
): StoryTimelineEntry | null {
  const item = asRecord(value);
  if (!item) {
    return null;
  }

  const year = asString(item.year).trim();
  const dateLabel = asString(item.dateLabel).trim();
  const title = asString(item.title).trim();
  const body = asString(item.body).trim();

  if (!year || !dateLabel || !title || !body) {
    return null;
  }

  const rawType = asString(item.entryType).trim();
  const entryType: StoryTimelineEntry["entryType"] =
    rawType === "teamJoin" ? "teamJoin" : "news";

  const imagesFromArray = Array.isArray(item.images)
    ? item.images
        .map((asset) => mapR2AssetToCmsImage(asset as R2AssetRef | null | undefined))
        .filter((image): image is NonNullable<typeof image> => image !== undefined)
    : [];

  const legacyImage = mapR2AssetToCmsImage(item.image as R2AssetRef | null | undefined);
  const images =
    imagesFromArray.length > 0
      ? imagesFromArray
      : legacyImage
        ? [legacyImage]
        : [];

  if (images.length === 0) {
    return null;
  }

  let teamMember: StoryTimelineEntry["teamMember"] | undefined;
  if (entryType === "teamJoin") {
    teamMember = mapTimelineRosterMember(item.teamMember);
    if (!teamMember) {
      return null;
    }
  }

  const key =
    typeof item._key === "string" && item._key.trim()
      ? item._key
      : `timeline-${index}`;
  const date = typeof item.date === "string" && item.date.trim() ? item.date.trim() : undefined;

  return {
    key,
    entryType,
    year,
    dateLabel,
    ...(date ? { date } : {}),
    title,
    body,
    images,
    ...(teamMember ? { teamMember } : {}),
  };
}

function pageStrings<T extends Record<string, string>>(row: Record<string, unknown>, fields: T) {
  return Object.fromEntries(Object.keys(fields).flatMap((key) =>
    typeof row[key] === "string" ? [[key, row[key].trim()]] : [],
  )) as Partial<T>;
}

export function mapAboutPage(doc: unknown): AboutPage | null {
  const row = asRecord(doc);
  if (!row || typeof row.title !== "string" || typeof row.mission !== "string") {
    return null;
  }

  return {
    _type: "aboutPage",
    title: row.title,
    ...pageStrings(row, aboutDefaults),
    heroImage: mapR2AssetToCmsImage(row.heroImage as R2AssetRef | undefined),
    timelineLabels: { ...timelineDefaults, ...pageStrings(asRecord(row.timelineLabels) ?? {}, timelineDefaults) },
    storySections: (Array.isArray(row.storySections) ? row.storySections : []).map((section) => {
      const item = asRecord(section) ?? {};
      return {
        title: asString(item.title),
        body: asString(item.body),
      };
    }),
    timelineHeading: asString(row.timelineHeading),
    timelineSummary: asString(row.timelineSummary),
    timelineEntries: (Array.isArray(row.timelineEntries) ? row.timelineEntries : [])
      .map((entry, index) => mapStoryTimelineEntry(entry, index))
      .filter((entry): entry is StoryTimelineEntry => entry !== null),
    mission: row.mission,
    vision: asString(row.vision),
    motto: asString(row.motto),
    values: (Array.isArray(row.values) ? row.values : []).map((value) => {
      const item = asRecord(value) ?? {};
      return {
        name: asString(item.name),
        description: asString(item.description),
      };
    }),
    cultureSummary: asString(row.cultureSummary),
    teamIntro: typeof row.teamIntro === "string" ? row.teamIntro : undefined,
    seo: mapSeo(row.seo),
  };
}

export function mapContactPage(doc: unknown): ContactPage | null {
  const row = asRecord(doc);
  if (!row || typeof row.headline !== "string") {
    return null;
  }

  return {
    _type: "contactPage",
    headline: row.headline,
    intro: asString(row.intro),
    ...pageStrings(row, contactDefaults),
    channels: (Array.isArray(row.channels) ? row.channels : []).map((channel) => {
      const item = asRecord(channel) ?? {};
      return {
        type: item.type as ContactPage["channels"][number]["type"],
        label: asString(item.label),
        value: !row.formHref && item.type === "email" && item.value === "kamiyonstudio@gmail.com"
          ? PUBLIC_EMAIL : asString(item.value),
        isPlaceholder: asBoolean(item.isPlaceholder),
      };
    }),
    ctaNote: typeof row.ctaNote === "string" ? row.ctaNote : undefined,
    faq: (Array.isArray(row.faq) ? row.faq : []).map((faq) => {
      const item = asRecord(faq) ?? {};
      return {
        question: asString(item.question),
        answer: asString(item.answer),
      };
    }),
    seo: mapSeo(row.seo),
  };
}

export function mapTeamMember(doc: unknown): TeamMember | null {
  const row = asRecord(doc);
  if (!row || typeof row.name !== "string") {
    return null;
  }

  return {
    _type: "teamMember",
    _id: typeof row._id === "string" ? row._id : undefined,
    name: row.name,
    role: asString(row.role),
    bio: asString(row.bio),
    photo: mapR2AssetToCmsImage(row.photo as R2AssetRef | null | undefined),
    inkPortrait: mapR2AssetToCmsImage(row.inkPortrait as R2AssetRef | undefined),
    usePhoto: typeof row.usePhoto === "boolean" ? row.usePhoto : undefined,
    socialLinks: mapSocialLinks(row.socialLinks),
    order: asNumber(row.order),
    isPlaceholder: asBoolean(row.isPlaceholder),
  };
}

/**
 * Maps a flat Gate 0 service document.
 * Rejects non-canonical slugs; ignores legacy category/outcomes fields.
 */
export function mapService(doc: unknown): Service | null {
  const row = asRecord(doc);
  if (!row || typeof row.title !== "string") {
    return null;
  }

  const slug = mapSlug(row.slug);
  if (!isServiceCategoryValue(slug.current)) {
    return null;
  }

  return {
    _type: "service",
    title: row.title,
    slug,
    tagline: asString(row.tagline),
    summary: asString(row.summary),
    body: mapPortableBody(row.body),
    capabilities: asStringArray(row.capabilities),
    sticker: mapR2AssetToCmsImage(row.sticker as R2AssetRef | undefined),
    cardAction: serviceAction(row.cardAction),
    primaryAction: serviceAction(row.primaryAction),
    secondaryAction: serviceAction(row.secondaryAction),
    workHeading: mapOptionalString(row.workHeading),
    showBody: typeof row.showBody === "boolean" ? row.showBody : undefined,
    capabilitiesHeading: mapOptionalString(row.capabilitiesHeading),
    galleryHeading: mapOptionalString(row.galleryHeading),
    galleryIntro: mapOptionalString(row.galleryIntro),
    showGallery: typeof row.showGallery === "boolean" ? row.showGallery : undefined,
    gallery: Array.isArray(row.gallery) ? row.gallery.slice(0, 6).flatMap((value) => {
      const sample = asRecord(value);
      if (!sample || !asString(sample.title).trim()) return [];
      return [{
        _key: mapOptionalString(sample._key),
        title: asString(sample.title),
        type: asString(sample.type),
        description: asString(sample.description),
        image: mapR2AssetToCmsImage(sample.image as R2AssetRef | undefined),
      }];
    }) : undefined,
    order: asNumber(row.order),
    isPlaceholder: asBoolean(row.isPlaceholder),
    seo: mapSeo(row.seo),
  };
}

/** Sort mapped services into Gate 0 fixed order (game → … → community-events). */
export function sortServicesCanonically(services: Service[]): Service[] {
  const order = new Map<string, number>(
    SERVICE_CATEGORIES.map((entry, index) => [entry.value, index]),
  );
  return [...services].sort(
    (a, b) =>
      (order.get(a.slug.current) ?? Number.POSITIVE_INFINITY) -
      (order.get(b.slug.current) ?? Number.POSITIVE_INFINITY),
  );
}

function mapProductMedia(value: unknown): ProductMedia[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((item, index) => {
    const row = asRecord(item) ?? {};
    return {
      _key: typeof row._key === "string" ? row._key : `media-${index}`,
      type: row.type === "video" ? "video" : "image",
      asset: mapR2AssetToCmsImage(row.asset as R2AssetRef | null | undefined, {
        alt: typeof row.alt === "string" ? row.alt : null,
        caption: typeof row.caption === "string" ? row.caption : null,
      }),
      alt: typeof row.alt === "string" ? row.alt : null,
      caption: typeof row.caption === "string" ? row.caption : null,
    };
  });
}

export function mapProduct(doc: unknown): Product | null {
  const row = asRecord(doc);
  if (!row || typeof row.title !== "string") {
    return null;
  }

  return {
    _type: "product",
    title: row.title,
    slug: mapSlug(row.slug),
    tagline: asString(row.tagline),
    genre: asString(row.genre),
    status: "original-ip",
    developmentStatus:
      (row.developmentStatus as Product["developmentStatus"] | undefined) ?? "tbd",
    overview: asString(row.overview),
    goals: asStringArray(row.goals),
    features: asStringArray(row.features),
    platforms: asStringArray(row.platforms),
    media: mapProductMedia(row.media),
    trailerUrl: typeof row.trailerUrl === "string" ? row.trailerUrl : undefined,
    isPlaceholder: asBoolean(row.isPlaceholder),
    order: asNumber(row.order),
    seo: mapSeo(row.seo),
  };
}

export function mapPortfolio(doc: unknown): Portfolio | null {
  const row = asRecord(doc);
  if (!row || typeof row.title !== "string" || !row.title.trim() ||
      !isPublicSlug(mapSlug(row.slug).current) ||
      (row.isPlaceholder === true && !canUseDemoContent())) {
    return null;
  }

  const challenge = asString(row.challenge);
  const shortDescription = asString(row.shortDescription) || challenge;

  return {
    _type: "portfolio",
    ...publicationFields(row),
    detailLabels: mapProjectDetailLabels(row.detailLabels),
    title: row.title,
    slug: mapSlug(row.slug),
    projectType: mapPortfolioProjectType(row.projectType),
    clientName: asString(row.clientName),
    industry: asString(row.industry),
    serviceType: asString(row.serviceType),
    status: mapPortfolioStatus(row.status),
    developmentPeriod: mapOptionalString(row.developmentPeriod),
    shortDescription,
    positioning: mapOptionalString(row.positioning),
    challenge,
    solution: asString(row.solution),
    impact: asString(row.impact),
    lessonsLearned: typeof row.lessonsLearned === "string" ? row.lessonsLearned : undefined,
    creativeDirection: optionalPortableBody(row.creativeDirection),
    process: optionalPortableBody(row.process),
    narrative: optionalPortableBody(row.narrative),
    technicalDevelopment: mapPortfolioTechnical(row.technicalDevelopment),
    gameplay: mapPortfolioGameplay(row.gameplay),
    credits: mapPortfolioCredits(row.credits),
    recognition: mapPortfolioRecognition(row.recognition),
    videos: mapPortfolioVideos(row.videos),
    externalLinks: row.externalLinks == null
      ? originalStoreLinks(asString(row._id))
      : mapPortfolioExternalLinks(row.externalLinks),
    coverImage: mapR2AssetToCmsImage(row.coverImage as R2AssetRef | null | undefined),
    gallery: (Array.isArray(row.gallery) ? row.gallery : [])
      .map((item, index) =>
        mapR2AssetToCmsImage(item as R2AssetRef | null | undefined, {
          _key:
            typeof asRecord(item)?._key === "string"
              ? (asRecord(item)!._key as string)
              : `gallery-${index}`,
        }),
      )
      .filter((image): image is NonNullable<typeof image> => Boolean(image)),
    featured: asBoolean(row.featured),
    isPlaceholder: asBoolean(row.isPlaceholder),
    publishedAt: typeof row.publishedAt === "string" ? row.publishedAt : undefined,
    seo: mapSeo(row.seo),
  };
}

/** @deprecated Use mapPortfolio. */
export const mapCaseStudy = mapPortfolio;

export function mapCommunityItem(doc: unknown): CommunityItem | null {
  const row = asRecord(doc);
  if (!row || typeof row.title !== "string") {
    return null;
  }

  return {
    _type: "communityItem",
    title: row.title,
    slug: mapSlug(row.slug),
    type: (row.type as CommunityItem["type"] | undefined) ?? "other",
    summary: asString(row.summary),
    body: mapPortableBody(row.body),
    date: typeof row.date === "string" ? row.date : undefined,
    location: typeof row.location === "string" ? row.location : undefined,
    coverImage: mapR2AssetToCmsImage(row.coverImage as R2AssetRef | null | undefined),
    externalUrl: typeof row.externalUrl === "string" ? row.externalUrl : undefined,
    isPlaceholder: asBoolean(row.isPlaceholder),
    seo: mapSeo(row.seo),
  };
}

/** Maps a partner doc to CMS shape; `id` prefers slug.current, then `_id`. */
export function mapPartner(doc: unknown): Partner | null {
  const row = asRecord(doc);
  if (!row || typeof row.label !== "string" || !row.label.trim()) {
    return null;
  }

  const slug = mapSlug(row.slug);
  const documentId = typeof row._id === "string" ? row._id : "";
  const id = slug.current || documentId;
  if (!id) {
    return null;
  }

  return {
    _type: "partner",
    id,
    label: row.label,
    slug,
    order: asNumber(row.order),
    logo: mapR2AssetToCmsImage(row.logo as R2AssetRef | null | undefined),
    isPlaceholder: asBoolean(row.isPlaceholder),
  };
}

/** Marquee slot shape used by PartnersMarquee / PARTNER_PLACEHOLDERS. */
export function mapPartnerToMarqueeItem(partner: Partner): {
  id: string;
  label: string;
  logoUrl: string | null;
  logoAlt: string;
} {
  return {
    id: partner.id,
    label: partner.label,
    logoUrl: getCmsImageUrl(partner.logo),
    logoAlt:
      typeof partner.logo?.alt === "string" && partner.logo.alt.trim()
        ? partner.logo.alt
        : partner.label,
  };
}

/** Maps an award doc; drops entries without a title (nothing to display). */
export function mapAward(doc: unknown): Award | null {
  const row = asRecord(doc);
  if (!row) {
    return null;
  }

  const title = asString(row.title).trim();
  if (!title) {
    return null;
  }

  const documentId = typeof row._id === "string" ? row._id.trim() : "";
  const label = asString(row.label).trim();
  const organization = asString(row.organization).trim();
  const year = asString(row.year).trim();
  const rawPlaceholder = asString(row.placeholderLabel).trim();
  const isPlaceholder = asBoolean(row.isPlaceholder);
  const placeholderLabel = rawPlaceholder
    ? rawPlaceholder
    : isPlaceholder
      ? "Placeholder"
      : "";

  return {
    _type: "award",
    id: documentId || rosterIdFromName(title),
    title,
    ...(label ? { label } : {}),
    ...(organization ? { organization } : {}),
    ...(year ? { year } : {}),
    order: asNumber(row.order),
    isPlaceholder,
    ...(placeholderLabel ? { placeholderLabel } : {}),
  };
}

/** Maps a testimonial doc; drops entries without quote or name. */
export function mapTestimonial(doc: unknown): Testimonial | null {
  const row = asRecord(doc);
  if (!row) {
    return null;
  }

  const quote = asString(row.quote).trim();
  const name = asString(row.name).trim();
  if (!quote || !name) {
    return null;
  }

  const documentId = typeof row._id === "string" ? row._id.trim() : "";
  const role = asString(row.role).trim();
  const photo = mapR2AssetToCmsImage(row.photo as R2AssetRef | null | undefined);

  return {
    _type: "testimonial",
    id: documentId || rosterIdFromName(name),
    quote,
    name,
    ...(role ? { role } : {}),
    ...(photo ? { photo } : {}),
    order: asNumber(row.order),
  };
}

/** Marquee slot shape used by the home testimonials strip. */
export function mapTestimonialToMarqueeItem(item: Testimonial): {
  id: string;
  quote: string;
  name: string;
  role?: string;
  photoUrl: string | null;
  photoAlt: string;
} {
  return {
    id: item.id,
    quote: item.quote,
    name: item.name,
    ...(item.role ? { role: item.role } : {}),
    photoUrl: getCmsImageUrl(item.photo),
    photoAlt:
      typeof item.photo?.alt === "string" && item.photo.alt.trim()
        ? item.photo.alt
        : item.name,
  };
}

function publicationFields(row: Record<string, unknown>) {
  return {
    _id: mapOptionalString(row._id),
    shareOnSocial: row.shareOnSocial === true,
    socialCaption: mapOptionalString(row.socialCaption),
  };
}

export function mapPost(doc: unknown): Post | null {
  const row = asRecord(doc);
  if (!row || typeof row.title !== "string" || !row.title.trim() ||
      !isPublicSlug(mapSlug(row.slug).current) || row.isPlaceholder === true ||
      typeof row.publishedAt !== "string" || !Number.isFinite(Date.parse(row.publishedAt))) {
    return null;
  }

  const body = mapBlogBody(row.body);
  if (isSamplePost(asString(row._id), body)) return null;

  return {
    _type: "post",
    ...publicationFields(row),
    ...pageStrings(row, postNavigationDefaults),
    title: row.title,
    slug: mapSlug(row.slug),
    authors: (Array.isArray(row.authors) ? row.authors : [])
      .map(mapTeamMember)
      .filter((author): author is TeamMember => Boolean(author)),
    featuredImage: mapR2AssetToCmsImage(row.featuredImage as R2AssetRef | null | undefined),
    body,
    seo: mapSeo(row.seo),
    publishedAt: row.publishedAt,
    updatedAt: typeof row.updatedAt === "string" ? row.updatedAt : undefined,
  };
}

export function mapCollection<T>(
  rows: unknown,
  mapItem: (doc: unknown) => T | null,
): T[] | null {
  if (!Array.isArray(rows)) {
    return null;
  }

  const mapped = rows.map(mapItem).filter((item): item is T => item !== null);
  return mapped;
}
