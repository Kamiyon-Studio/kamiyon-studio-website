import Image from "next/image";
import { BookOpen, Route, UsersRound } from "lucide-react";
import { PageOpeningHero } from "@/components/sections/PageOpeningHero";
import type { AboutPage } from "@/lib/cms/types";

type AboutHeroProps = { aboutPage: AboutPage; hasTeam: boolean };

export function AboutHero({ aboutPage, hasTeam }: AboutHeroProps) {
  return (
    <PageOpeningHero
      id="about-hero"
      title={<>About <span className="hand">us.</span></>}
      ariaLabel="About us"
      description={aboutPage.mission}
      illustration={
        <figure className="studio-illustration studio-artist">
          <Image
            src="/assets/characters/kami-sketch.webp"
            alt="Kami-chan drawing in her cherry blossom sketchbook"
            width={800}
            height={800}
            unoptimized
          />
          <figcaption>Kami-chan, our studio mascot</figcaption>
        </figure>
      }
    >
      <nav className="studio-actions" aria-label="About this studio">
        <a className="studio-link" href="#our-story"><BookOpen aria-hidden />Our story</a>
        <a className="studio-link" href="#timeline"><Route aria-hidden />Timeline</a>
        {hasTeam && <a className="studio-link" href="#team"><UsersRound aria-hidden />Our team</a>}
      </nav>
    </PageOpeningHero>
  );
}
