import { ArrowUpRight, Gamepad2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { getCatalogBuild } from "@/lib/cms/fallbacks/project-links";
import { getCmsImageUrl } from "@/lib/cms/image";
import type { Portfolio } from "@/lib/cms/types";
import { ITCH_URL } from "@/lib/contact/channels";
import { getPortfolioCardDescription } from "@/lib/portfolio/case-study";
import "./chapters.css";

const preferredShots: Record<string, string> = {
  "flappy-awie": "gallery-02-gameplay.jpg",
  "vocabu-wildlife-edition": "gallery-02-word-completion.jpg",
  "debug-log": "gallery-03-gameplay-targeting.png",
};

const chainySite = "https://itschainy.vercel.app/";
const newTab = { target: "_blank", rel: "noopener noreferrer" };

export function EclipseCover() {
  return (
    <span className="sb-eclipse" role="img" aria-label="Eclipse concept illustration">
      <span>Eclipse</span><small>Concept art</small>
    </span>
  );
}

function Illustration({ project }: { project?: Portfolio }) {
  if (!project) {
    return (
      <span className="sb-cast">
        <Image src="/assets/characters/chainy.webp" alt="Chainy skipping with her book" width={700} height={700} unoptimized />
        <Image src="/assets/characters/cryptita-plays.webp" alt="The winged Cryptita Plays mascot" width={700} height={700} unoptimized />
      </span>
    );
  }
  const slug = project.slug.current;
  const file = preferredShots[slug];
  const gallery = project.gallery.filter(image => getCmsImageUrl(image));
  const art = (file && gallery.find(image => image.key?.endsWith(file) || image.url?.endsWith(file)))
    || gallery.find(image => /gameplay/i.test(image.alt ?? ""))
    || (getCmsImageUrl(project.coverImage) ? project.coverImage : gallery[0]);
  const src = getCmsImageUrl(art);
  if (src) {
    return <Image className="sb-shot" src={src} alt={art?.alt || project.title}
      width={1024} height={576} sizes="(max-width:760px) 90vw, (max-width:1400px) 42vw, 555px" />;
  }
  if (slug === "eclipse") return <EclipseCover />;
  return <span className="sb-cover"><Gamepad2 aria-hidden />{project.title}</span>;
}

function Chapter({ project, last, home }: {
  project?: Portfolio;
  last: boolean;
  home: boolean;
}) {
  const Title = home ? "h3" : "h2";
  const slug = project?.slug.current ?? "chainy";
  const title = project?.title ?? "Chainy";
  const href = project ? "/portfolio/" + slug : chainySite;
  const store = project?.externalLinks.find(link => link.kind === "store");
  const build = store && getCatalogBuild(store.url);
  const credit = project?.projectType === "client-work"
    ? ["Client project", project.clientName].filter(Boolean).join(" · ")
    : "Kamiyon Studio original";

  return (
    <article className="sb-chapter" aria-labelledby={slug + "-heading"}>
      <Link href={href} {...(!project && newTab)} className="sb-picture" aria-label={"View project: " + title}>
        <span><Illustration project={project} /></span>
      </Link>
      <div className="sb-copy">
        <Title id={slug + "-heading"}>{title}</Title>
        {project ? (
          <>
            <b>{credit}{!home && build?.status ? " · " + build.status : ""}</b>
            <p>{build?.description || (slug === "flappy-awie"
              ? "Guide Awie through the gaps in a one-button arcade game built for the student group’s events."
              : getPortfolioCardDescription(project))}</p>
            <div className="studio-actions">
              {store && (
                <a className="studio-button studio-button--primary" href={store.url} {...newTab}>
                  {store.label}<span className="sr-only">, {title}</span>
                </a>
              )}
              <Link href={href} className="studio-link">
                View project<span className="sr-only">, {title}</span><ArrowUpRight aria-hidden size={17} />
              </Link>
            </div>
          </>
        ) : (
          <>
            <b>In development with <a href="https://cryptitaplays.com/" {...newTab}>Cryptita Plays</a></b>
            <p>
              Join Chainy on an offline adventure through Web3, blockchain and AI with mini-games and quizzes.
              {!home && " The Android beta covers Web3. We also run playtests at schools and community events."}
            </p>
            <div className="studio-actions">
              <a className="studio-button studio-button--primary" href={chainySite + "#beta"} {...newTab}>Try the Android beta</a>
              <a href={chainySite + "#host"} className="studio-link" {...newTab}>Host a playtest <ArrowUpRight aria-hidden size={17}/></a>
            </div>
          </>
        )}
      </div>
      {!last && <svg viewBox="0 0 700 110" aria-hidden className="sb-route">
        <path d="M18 1Q38 116 323 57C428 29 356-14 329 26C299 78 658 119 682 109" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="6 8" strokeLinecap="round"/>
      </svg>}
    </article>
  );
}

export function GameChapters({ projects, home = false }: { projects: Portfolio[]; home?: boolean }) {
  const games = projects.filter(item => !item.isPlaceholder && item.serviceType === "game-development");
  // Only rank the editor's picks. A cleared selection never pulls in other records.
  const featured = ["vocabu-wildlife-edition", "flappy-awie"];
  const selected = home
    ? [...featured.flatMap(slug => games.filter(game => game.slug.current === slug)),
        ...games.filter(game => !featured.includes(game.slug.current))].slice(0, 2)
    : games.filter(game => game.projectType === "original-ip");

  return (
    <section id="games" className="sb-chapters" aria-label="Games">
      <div className="studio-wrap">
        {home && <h2 className="studio-heading">Our <span className="hand">games.</span></h2>}
        <Chapter last={!selected.length} home={home} />
        {selected.map((project, index) => (
          <Chapter key={project.slug.current} project={project}
            last={index === selected.length - 1} home={home} />
        ))}
        <div className="sb-catalog">
          {home ? (
            <Link href="/games" className="studio-link">See all games <ArrowUpRight aria-hidden size={20}/></Link>
          ) : (
            <a href={ITCH_URL} className="studio-link" {...newTab}>Full catalog on itch.io <ArrowUpRight aria-hidden size={20}/></a>
          )}
        </div>
      </div>
    </section>
  );
}
