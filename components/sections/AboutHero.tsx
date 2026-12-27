import Image from "next/image";
import { BookOpen, Route, UsersRound } from "lucide-react";
import { PageOpeningHero } from "@/components/sections/PageOpeningHero";
import { editorLink } from "@/lib/cms/editor-link";
import { getCmsImageUrl } from "@/lib/cms/image";
import { aboutDefaults, aboutIllustration } from "@/lib/cms/people-pages";
import type { AboutPage } from "@/lib/cms/types";

type AboutHeroProps = { aboutPage: AboutPage; hasTeam: boolean };

export function AboutHero({ aboutPage, hasTeam }: AboutHeroProps) {
  const { title, storyLabel, storyHref, timelineLabel, timelineHref, teamLabel, teamHref } = { ...aboutDefaults, ...aboutPage };
  const accent = aboutPage.titleAccent ?? (title === "About" ? aboutDefaults.titleAccent : "");
  const image = aboutPage.heroImage ?? aboutIllustration;
  return (
    <PageOpeningHero
      id="about-hero"
      title={<>{title}{accent && <> <span className="hand">{accent}</span></>}</>}
      ariaLabel={[title, accent].filter(Boolean).join(" ")}
      description={aboutPage.mission}
      illustration={
        <figure className="studio-illustration studio-artist">
          <Image
            src={getCmsImageUrl(image) ?? aboutIllustration.url}
            alt={image.alt ?? ""}
            width={800}
            height={800}
            unoptimized
          />
          {image.caption && <figcaption>{image.caption}</figcaption>}
        </figure>
      }
    >
      <nav className="studio-actions" aria-label="About this studio">
        {aboutPage.storySections.length > 0 && (
          <a className="studio-link" href={editorLink(storyHref, aboutDefaults.storyHref)}><BookOpen aria-hidden />{storyLabel}</a>
        )}
        <a className="studio-link" href={editorLink(timelineHref, aboutDefaults.timelineHref)}><Route aria-hidden />{timelineLabel}</a>
        {hasTeam && <a className="studio-link" href={editorLink(teamHref, aboutDefaults.teamHref)}><UsersRound aria-hidden />{teamLabel}</a>}
      </nav>
    </PageOpeningHero>
  );
}
