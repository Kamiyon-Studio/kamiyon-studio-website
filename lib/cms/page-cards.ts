import { editorLink } from "./editor-link";
import type { PageAction } from "./page-copy";
import type { CmsImage, Portfolio } from "./types";
import { getCmsImageUrl } from "./image";

export type PageCard = {
  _key: string;
  projectSlug?: string;
  title?: string;
  description?: string;
  credit?: string;
  partner?: string;
  partnerHref?: string;
  href?: string;
  primary?: PageAction;
  secondary?: PageAction;
  slides?: CmsImage[];
  viewLabel?: string;
};

export const cardProjection = `cards[]{
  _key, "projectSlug": project->slug.current, "linked": defined(project._ref),
  title, description, credit, partner, partnerHref, href,
  primary{label,href}, secondary{label,href}, viewLabel, slides[]{url,key,alt}
}`;

export function mapCards(value: unknown): PageCard[] | undefined {
  if (!Array.isArray(value)) return;
  return value.flatMap((card: PageCard & {linked?: boolean}) => {
    if (!card || (card.linked && !card.projectSlug)) return [];
    const href = editorLink(card.href);
    if (!card.projectSlug && !(card.title?.trim() && href)) return [];
    return [{ ...card, href, partnerHref: editorLink(card.partnerHref),
      slides: card.slides?.filter(image => !!getCmsImageUrl(image)).slice(0,3) }];
  });
}

export function resolveCards(cards: PageCard[], projects: Portfolio[]) {
  const bySlug = new Map(projects.filter(item => !item.isPlaceholder).map(item => [item.slug.current, item]));
  return cards.flatMap(card => {
    const project = card.projectSlug ? bySlug.get(card.projectSlug) : undefined;
    if (card.projectSlug && !project) return [];
    return [{card, project}];
  });
}
