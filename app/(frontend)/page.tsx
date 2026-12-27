import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Blossoms, Flowers } from "@/components/sections/Blossoms";
import { GameChapters } from "@/components/sections/GameChapters";
import { HeroBrand } from "@/components/sections/HeroBrand";
import { PartnersMarquee } from "@/components/sections/PartnersMarquee";
import { RecognitionAwards } from "@/components/sections/RecognitionAwards";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import {
  awardsFallback,
  homePageFallback,
  demoPortfolio,
  resolveWithFallback,
  servicesFallback,
} from "@/lib/cms/fallbacks";
import { mapPartnerToMarqueeItem } from "@/lib/cms/mappers";
import {
  getAwards,
  getHomePage,
  getPartners,
  getPortfolioItems,
  getServices,
} from "@/lib/cms/queries";
import { PARTNER_PLACEHOLDERS } from "@/lib/home/partner-placeholders";
import {buildSitePageMetadata as buildPageMetadata} from "@/lib/site-settings/metadata";
import { homeContent, inviteCopy } from "@/lib/cms/page-copy";
import { externalTarget, editorLink } from "@/lib/cms/editor-link";
import type { Award, HomePage } from "@/lib/cms/types";

// Owner-confirmed exceptions while the published homepage still has the old selection.
const pgdxId = "50495945-8dbf-499c-be37-1f855124f54e";
const manilaId = "d82e371a-ea6f-492e-bad3-d6e9c465fcf1";

async function selectedAwards(selection: Award[]) {
  const awards = selection.flatMap(award => {
    if (award.id === pgdxId && award.title === "Indie Game Star 2026" && award.isPlaceholder) {
      return [{ ...award, isPlaceholder: false, placeholderLabel: undefined }];
    }
    return award.isPlaceholder ? [] : [award];
  });
  if (awards.length && !awards.some(award => award.id === manilaId)) {
    const manila = (await getAwards())?.find(award =>
      award.id === manilaId && !award.isPlaceholder && award.title === "Top 8"
    );
    if (manila) awards.push(manila);
  }
  return awards;
}

async function getHomePageContent() {
  const homeCms = await getHomePage();

  if (homeCms === null) {
    // Missing singleton follows the explicit demo/production fallback policy.
    const [services, partners, awards, allPortfolioItems] = await Promise.all([
      getServices(),
      getPartners(),
      getAwards(),
      getPortfolioItems(),
    ]);

    return {
      portfolioItems: resolveWithFallback(allPortfolioItems, demoPortfolio),
      services: resolveWithFallback(services, servicesFallback),
      awards: resolveWithFallback(awards, awardsFallback),
      partners: resolveWithFallback(
        partners?.map(mapPartnerToMarqueeItem) ?? null,
        PARTNER_PLACEHOLDERS,
      ),
    };
  }

  // An empty selection stays empty.
  return {
    home: homeCms,
    portfolioItems: homeCms.portfolioItems,
    services: homeCms.services,
    awards: homeCms.presentation ? homeCms.awards.filter(a => !a.isPlaceholder) : await selectedAwards(homeCms.awards),
    partners: homeCms.partners.filter((partner) => !partner.isPlaceholder).map(mapPartnerToMarqueeItem),
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const home = resolveWithFallback(await getHomePage(), homePageFallback) as HomePage;

  return buildPageMetadata({
    title: home.seo.title,
    description: home.seo.description,
    path: "/",
    ogImage: home.seo.ogImage,
    noIndex: home.seo.noIndex,
  });
}

function Gamepad() {
  return (
    <svg className="studio-pad" aria-hidden viewBox="0 0 320 190">
      <path d="M148 42Q132 17 162 14T203 1" fill="none" stroke="#a33161" strokeWidth="6" strokeLinecap="round"/>
      <path fill="#db427b" d="M51 64C61 24 102 23 132 45H188C218 23 259 24 269 64L293 142C305 196 248 199 222 154L209 137H111L98 154C72 199 15 196 27 142Z"/>
      <path fill="#fff7ee" stroke="#a33161" strokeWidth="5" d="M51 54C61 14 102 13 132 35H188C218 13 259 14 269 54L293 132C305 186 248 189 222 144L209 127H111L98 144C72 189 15 186 27 132Z"/>
      <path fill="#692548" d="M58 70H78V50H97V70H117V89H97V109H78V89H58Z"/>
      <circle cx="214" cy="92" r="14" fill="#ff649d"/>
      <circle cx="245" cy="66" r="14" fill="#ffbd39"/>
      <Flowers blooms={[[160,84,21,"#ff85ac"], [24,31,16,"#ff719a"], [301,90,12,"white"]]} />
    </svg>
  );
}

export default async function Home() {
  const content = await getHomePageContent();
  const { portfolioItems, services, partners, awards } = content;
  const home = "home" in content ? content.home : undefined;
  const copy = homeContent(home?.presentation);
  const invite = home?.presentation ? home.contactCta : inviteCopy;
  const destination = editorLink(invite.ctaHref, "/contact");
  // The national win and continental semifinal are separate milestones.
  const legacy = awards.filter(item => item.organization === "GameJam Plus 2025/2026" && item.year === "2026");
  const win = !home?.presentation && legacy.find(item => item.title === "Best Game - Philippines" && item.label === "Honorable Mention");
  const verifiedAwards = awards.filter(item => item !== win);
  const hasPublishedWin = verifiedAwards.some(item =>
    item.year === "2026" && /^game\s*jam\s*plus(?: 2025\/2026)?$/i.test(item.organization ?? "") &&
    /^best game(?: -)? philippines$/i.test(item.title));
  if (win && !hasPublishedWin) {
    verifiedAwards.unshift({ ...win, title: "Best Game Philippines", label: "VOCABU",
      organization: "GameJamPlus", year: "2025/26" });
  }
  return (
    <>
      <HeroBrand copy={copy} />
      {partners.length > 0 && <PartnersMarquee eyebrow={copy.partnersHeading} partners={partners} />}
      <div id="home-projects" className="book-paper">
        <GameChapters projects={portfolioItems} home cards={home?.cards} heading={copy.gamesHeading} action={copy.moreGames} />
      </div>
      {services.length > 0 && (
        <section id="home-services" aria-labelledby="services-title">
          <div className="studio-wrap studio-services">
            <div>
              <Gamepad />
              <h2 className="studio-heading" id="services-title">{copy.servicesHeading === "Our services." ? <>Our <span className="hand">services.</span></> : copy.servicesHeading}</h2>
              <p className="studio-intro mt-5">{copy.servicesIntro}</p>
              <div className="studio-actions">
                <Link className="studio-button studio-button--primary" href={copy.allServices.href} {...externalTarget(copy.allServices.href)}>{copy.allServices.label} <ArrowRight aria-hidden /></Link>
                <Link className="studio-link" href={copy.discuss.href} {...externalTarget(copy.discuss.href)}>{copy.discuss.label} <ArrowUpRight aria-hidden size={18} /></Link>
              </div>
            </div>
            <ul>
              {services.map(service => (
                <li key={service.slug.current}>
                  <Link href={service.cardAction?.href || `/services/${service.slug.current}`} {...externalTarget(service.cardAction?.href || "")}>
                    <ServiceIcon slug={service.slug.current} image={service.sticker} />
                    {service.title}
                    <ArrowUpRight aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      {verifiedAwards.length > 0 && (
        <RecognitionAwards awards={verifiedAwards} heading={copy.awardsHeading} eyebrow="" />
      )}
      <section className="studio-invite" aria-labelledby="invite-heading">
        <Blossoms branches />
        <div className="studio-wrap">
          <Image src={copy.inviteImage.url} alt={copy.inviteImage.alt} width={800} height={800} unoptimized />
          <div>
            <h2 id="invite-heading" className="studio-heading">{invite.title === inviteCopy.title ? <>Have a game<br/>in <span className="hand">mind?</span></> : invite.title}</h2>
            <p className="studio-intro mt-5">{invite.body}</p>
            <div className="studio-actions">
              <Link className="studio-button studio-button--primary" href={destination} {...externalTarget(destination)}>{invite.ctaLabel} <ArrowUpRight aria-hidden /></Link>
              <Link className="studio-link" href={copy.work.href} {...externalTarget(copy.work.href)}>{copy.work.label} <ArrowRight aria-hidden size={18} /></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
