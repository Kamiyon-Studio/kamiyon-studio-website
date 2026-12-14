import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { getCmsImageUrl } from "@/lib/cms/image";
import type { Portfolio } from "@/lib/cms/types";
import { GameplayPreview } from "./GameplayPreview";

export function HeroOpening({ project }: { project?: Portfolio }) {
  const vocabu = project?.slug.current === "vocabu-wildlife-edition";
  const images = project ? [project.coverImage, ...project.gallery] : [];
  const available = images.flatMap((image) => {
    const src = getCmsImageUrl(image);
    return src ? [{ src, alt: image?.alt || `${project?.title} preview`, label: "Preview" }] : [];
  });
  const gameplay = vocabu ? available.flatMap((image) => {
    if (image.src.includes("word-completion")) return [{ ...image, label: "Word puzzle" }];
    if (image.src.includes("classification")) return [{ ...image, label: "Animal sorting" }];
    return [];
  }) : [];
  const frames = gameplay.length ? gameplay : available.slice(0, 1);
  const comparison = project?.gameplay?.dualStateTable;

  return (
    <section id="home-hero" data-nav-theme="light" aria-label="Studio opening" className="studio-wrap studio-opening">
      <div>
        <p className="studio-kicker">Kamiyon Studio</p>
        <h1>We build <em>games</em> and design digital experiences.</h1>
        <p className="studio-intro">We’re a creative technology studio based in the Philippines. We make original games and help clients build learning experiences, interfaces and brand identities.</p>
        <div className="studio-actions">
          <Button href="/contact">Discuss a project</Button>
          <Link href="/portfolio" className="studio-link">View our work <ArrowRight size={19} aria-hidden /></Link>
        </div>
      </div>
      {project && (
        <article data-testid="hero-artwork" className="studio-feature" aria-labelledby="hero-project-title">
          <GameplayPreview frames={frames} />
          <div className="studio-caption">
            <div>
              <h2 id="hero-project-title">
                <Link href={`/portfolio/${project.slug.current}`}>{project.title}</Link>
              </h2>
              <p className="studio-credit">{vocabu ? "Best Game Philippines · GameJamPlus 2025/26" : project.positioning || project.shortDescription}</p>
            </div>
            <Link href={`/portfolio/${project.slug.current}`} aria-label={`Read the ${project.title} case study`}>
              <ArrowUpRight size={23} aria-hidden />
            </Link>
          </div>
        {!frames.length && comparison && comparison.rows.length > 0 ? (
          <table className="mt-6 w-full table-fixed border-collapse text-left text-sm">
            <caption className="sr-only">{project.title} gameplay comparison</caption>
            <thead>
              <tr className="border-b border-[var(--color-charcoal)]/20">
                <th className="pb-3 pr-2"><span className="sr-only">Aspect</span></th>
                <th className="pb-3 pr-2">{comparison.leftLabel}</th>
                <th className="pb-3">{comparison.rightLabel}</th>
              </tr>
            </thead>
            <tbody>
              {comparison.rows.slice(0, 3).map((row) => (
                <tr key={row._key || row.aspect} className="border-b border-[var(--color-charcoal)]/15 align-top">
                  <th className="py-3 pr-2 font-medium">{row.aspect}</th>
                  <td className="py-3 pr-2 break-words">{row.left}</td>
                  <td className="py-3 break-words">{row.right}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}

        </article>
      )}
    </section>
  );
}
