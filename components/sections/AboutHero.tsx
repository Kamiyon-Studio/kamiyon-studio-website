import Image from "next/image";
import { PageOpeningHero } from "@/components/sections/PageOpeningHero";
import type { AboutPage } from "@/lib/cms/types";

type AboutHeroProps = { aboutPage: AboutPage };

export function AboutHero({ aboutPage }: AboutHeroProps) {
  return (
    <PageOpeningHero
      id="about-hero"
      title={<>About <span className="hand">us.</span></>}
      ariaLabel="About us"
      description={aboutPage.mission}
    >
      <figure className="studio-artist">
        <Image
          src="/assets/characters/kami-sketch.webp"
          alt="Kami-chan drawing in her cherry blossom sketchbook"
          width={800}
          height={800}
          unoptimized
        />
        <figcaption>Kami-chan, our studio mascot</figcaption>
      </figure>
      <nav className="studio-actions" aria-label="About this studio">
        <a className="studio-link" href="#our-story">Our story</a>
        <a className="studio-link" href="#timeline">Timeline</a>
        <a className="studio-link" href="#team">Our team</a>
      </nav>
    </PageOpeningHero>
  );
}
