import { ArrowUpRight, Gamepad2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { GamePreview } from "@/components/ui/GamePreview";
import { externalTarget } from "@/lib/cms/editor-link";
import { getCatalogBuild } from "@/lib/cms/fallbacks/project-links";
import { getCmsImageUrl } from "@/lib/cms/image";
import { resolveCards, type PageCard } from "@/lib/cms/page-cards";
import { homeCopy, listingDefaults, pageAction, type PageAction } from "@/lib/cms/page-copy";
import type { Portfolio } from "@/lib/cms/types";
import { getPortfolioCardDescription } from "@/lib/portfolio/case-study";
import { gamePreview } from "@/lib/portfolio/game-preview";
import "./chapters.css";

function Illustration({ project, title, card }: { project?: Portfolio; title:string; card: PageCard }) {
  const frames = card.slides?.length ? card.slides.map(image => getCmsImageUrl(image)!) : project ? gamePreview(project) : undefined;
  if (frames?.length) return <GamePreview frames={frames} title={title} alt={card.slides?.[0]?.alt} />;
  const art = getCmsImageUrl(project?.coverImage)
    ? project?.coverImage
    : project?.gallery.find(image => getCmsImageUrl(image));
  const src = getCmsImageUrl(art);
  if (src) return <Image className="sb-shot" src={src} alt={art?.alt || title}
    width={1024} height={576} sizes="(max-width:760px) 90vw, (max-width:1400px) 42vw, 555px" />;
  return <span className="sb-cover"><Gamepad2 aria-hidden />{title}</span>;
}

function Chapter({ project, card, last, home }: {
  project?: Portfolio;
  card: PageCard;
  last: boolean;
  home: boolean;
}) {
  const Title = home ? "h3" : "h2";
  const slug = project?.slug.current ?? card._key;
  const title = card.title || project?.title || "";
  const href = card.href || "/portfolio/" + slug;
  const store = project?.externalLinks.find(link => link.kind === "store");
  const primary = pageAction(card.primary, {label:store?.label ?? "",href:store?.url ?? ""});
  const secondary = pageAction(card.secondary, {label:"View project", href});
  const credit = card.credit ?? (project?.projectType === "client-work"
    ? ["Client project", project.clientName].filter(Boolean).join(" · ")
    : project ? "Kamiyon Studio original" : "");
  const wide = card.slides?.[0]?.url === "/assets/game-previews/chainy.webp";
  return (
    <article className="sb-chapter" aria-labelledby={slug + "-heading"}>
      <Link href={href} {...externalTarget(href)} className="sb-picture" aria-label={"View project: " + title}>
        <span className={wide ? "sb-wide" : undefined}><Illustration project={project} title={title} card={card} /></span>
      </Link>
      <div className="sb-copy">
        <Title id={slug + "-heading"}>{title}</Title>
        {(credit || card.partner) && <b>{credit} {card.partnerHref
          ? <a href={card.partnerHref} {...externalTarget(card.partnerHref)}>{card.partner}</a>
          : card.partner}</b>}
        <p>{card.description || (project && getPortfolioCardDescription(project))}</p>
        <div className="studio-actions">
          {primary.href && primary.label && <Link className="studio-button studio-button--primary" href={primary.href} {...externalTarget(primary.href)}>
            {primary.label}<span className="sr-only">, {title}</span>
          </Link>}
          <Link href={secondary.href} className="studio-link" {...externalTarget(secondary.href)}>
            {secondary.label}<span className="sr-only">, {title}</span><ArrowUpRight aria-hidden size={17} />
          </Link>
        </div>
      </div>
      {!last && <svg viewBox="0 0 700 110" aria-hidden className="sb-route">
        <path d="M18 1Q38 116 323 57C428 29 356-14 329 26C299 78 658 119 682 109" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="6 8" strokeLinecap="round"/>
      </svg>}
    </article>
  );
}

// Backward compatibility for the previous site and offline demo.
function legacyCards(games: Portfolio[], home: boolean): PageCard[] {
  const featured = ["vocabu-wildlife-edition", "flappy-awie"];
  const selected = home
    ? [...featured.flatMap(slug => games.filter(game => game.slug.current === slug)),
        ...games.filter(game => !featured.includes(game.slug.current))].slice(0, 2)
    : games.filter(game => game.projectType === "original-ip");
  return [chainyCard(home), ...selected.map(game=>{
    const store = game.externalLinks.find(link=>link.kind==="store");
    const build = store && getCatalogBuild(store.url);
    return { _key: game.slug.current, projectSlug: game.slug.current,
      description: build?.description || (game.slug.current === "flappy-awie" ? awieDescription : undefined),
      credit: !home && build?.status ? "Kamiyon Studio original · "+build.status : undefined };
  })];
}

import { awieDescription, chainyCard } from "@/lib/cms/page-copy";

export function GameChapters({projects, home=false, cards, heading=homeCopy.gamesHeading,
  action=home ? homeCopy.moreGames : listingDefaults.gamesPage.action}: {
  projects: Portfolio[]; home?:boolean; cards?:PageCard[]; heading?:string; action?:PageAction;
}) {
  const games = projects.filter(item => !item.isPlaceholder && item.serviceType === "game-development");
  const selected = resolveCards(cards ?? legacyCards(games, home), games);
  const split = heading.lastIndexOf(" ") + 1;
  return (
    <section id="games" className="sb-chapters" aria-label="Games">
      <div className="studio-wrap">
        {home && <h2 className="studio-heading">{heading.slice(0,split)}<span className="hand">{heading.slice(split)}</span></h2>}
        {selected.map(({project,card}, index) => (
          <Chapter project={project} card={card} key={card._key} last={index === selected.length-1} home={home}/>
        ))}
        <div className="sb-catalog">
          <Link href={action.href} {...externalTarget(action.href)} className="studio-link">{action.label} <ArrowUpRight aria-hidden size={20}/></Link>
        </div>
      </div>
    </section>
  );
}
