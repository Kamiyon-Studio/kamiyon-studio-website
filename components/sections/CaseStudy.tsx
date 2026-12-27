import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PortableText } from "@/components/ui/PortableText";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { GamePreview } from "@/components/ui/GamePreview";
import { externalTarget } from "@/lib/cms/editor-link";
import { projectDetailDefaults, type ProjectDetailLabels } from "@/lib/portfolio/detail-labels";
import { getCmsImageUrl } from "@/lib/cms/image";
import type {
  CaseStudy as CaseStudyType,
  PortfolioGameplay,
  PortfolioTechnicalDevelopment,
} from "@/lib/cms/types";
import {
  hasGameplay,
  hasPortableText,
  hasTechnicalDevelopment,
} from "@/lib/portfolio/case-study";
import { gamePreview } from "@/lib/portfolio/game-preview";
import { ProjectGallery } from "./ProjectGallery";
import { ProjectSidebar } from "./ProjectSidebar";

function ProseSection({ heading, body }: { heading: string; body: string }) {
  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
        {heading}
      </h2>
      <p className="mt-3 text-base text-[var(--text-secondary)]">{body}</p>
    </div>
  );
}

function GameplaySection({ gameplay, labels }: { gameplay: PortfolioGameplay; labels: ProjectDetailLabels }) {
  const table = gameplay.dualStateTable;

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
        {labels.gameplay}
      </h2>
      {hasPortableText(gameplay.mechanics) ? (
        <div className="mt-3">
          <PortableText blocks={gameplay.mechanics!} />
        </div>
      ) : null}
      {table && table.rows.length > 0 ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full table-fixed border-collapse text-left text-sm wrap-anywhere text-[var(--text-secondary)]">
            <caption className="sr-only">{labels.comparison}</caption>
            <thead>
              <tr className="border-b border-[var(--border-default)]">
                <th className="py-2 pr-4 font-medium text-[var(--text-muted)]">{labels.aspect}</th>
                <th className="py-2 pr-4 font-medium text-[var(--text-primary)]">
                  {table.leftLabel}
                </th>
                <th className="py-2 font-medium text-[var(--text-primary)]">
                  {table.rightLabel}
                </th>
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, index) => (
                <tr
                  key={row._key ?? `${row.aspect}-${index}`}
                  className="border-b border-[var(--border-default)]"
                >
                  <th className="py-2 pr-4 font-medium text-[var(--text-primary)]">
                    {row.aspect}
                  </th>
                  <td className="py-2 pr-4">{row.left}</td>
                  <td className="py-2">{row.right}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {gameplay.controls.length > 0 ? (
        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          {gameplay.controls.map((control, index) => (
            <div key={control._key ?? `${control.input}-${index}`}>
              <dt className="font-medium text-[var(--text-primary)]">{control.input}</dt>
              <dd className="text-[var(--text-secondary)]">{control.action}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}

function TechnicalSection({
  technical,
  labels,
}: {
  technical: PortfolioTechnicalDevelopment;
  labels: ProjectDetailLabels;
}) {
  const facts = [
    technical.platforms ? { label: labels.platforms, value: technical.platforms } : null,
    technical.input ? { label: labels.input, value: technical.input } : null,
    technical.origin ? { label: labels.origin, value: technical.origin } : null,
    technical.engine ? { label: labels.engine, value: technical.engine } : null,
  ].filter((fact): fact is { label: string; value: string } => fact !== null);

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
        {labels.technical}
      </h2>
      {facts.length > 0 ? (
        <dl className="mt-3 space-y-2 text-sm">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="font-medium text-[var(--text-muted)]">{fact.label}</dt>
              <dd className="text-[var(--text-secondary)]">{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {technical.systems.length > 0 ? (
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-[var(--text-secondary)]">
          {technical.systems.map((system) => (
            <li key={system}>{system}</li>
          ))}
        </ul>
      ) : null}
      {hasPortableText(technical.body) ? (
        <div className="mt-4">
          <PortableText blocks={technical.body!} />
        </div>
      ) : null}
    </div>
  );
}

type CaseStudyProps = {
  caseStudy: CaseStudyType;
};

export function CaseStudy({ caseStudy }: CaseStudyProps) {
  const labels = caseStudy.detailLabels ?? projectDetailDefaults;
  const frames = gamePreview(caseStudy);
  const coverImageUrl = getCmsImageUrl(caseStudy.coverImage);
  const hasCover = Boolean(coverImageUrl || frames);
  const description = caseStudy.shortDescription.trim();
  const showGameplay = hasGameplay(caseStudy.gameplay);
  const showTechnical = hasTechnicalDevelopment(caseStudy.technicalDevelopment);
  const showNarrative = hasPortableText(caseStudy.narrative);
  const showCreative = hasPortableText(caseStudy.creativeDirection);
  const showProcess = hasPortableText(caseStudy.process);
  const showCredits = caseStudy.credits.length > 0;
  const showRecognition = caseStudy.recognition.length > 0;
  const showVideos = caseStudy.videos.length > 0;
  const store = caseStudy.externalLinks.find((link) => link.kind === "store");
  const otherLinks = caseStudy.externalLinks.filter((link) => link !== store);

  return (
    <article className="studio-case">
      <header className="studio-page-intro">
        <div className={hasCover ? "studio-wrap grid items-center gap-8 lg:grid-cols-2 lg:gap-14 lg:text-left" : "studio-wrap"}>
          <div>
            {caseStudy.isPlaceholder ? (
              <Badge variant="placeholder" className="mb-4">
                Placeholder case study
              </Badge>
            ) : null}
            <h1 className="studio-page-title">{caseStudy.title}</h1>
            {caseStudy.positioning ? (
              <p className="studio-lead mt-4">{caseStudy.positioning}</p>
            ) : null}
            {store ? (
              <Button href={store.url} className="mt-6">{store.label}</Button>
            ) : null}
          </div>
          {hasCover ? (
            <div className="studio-photo relative mx-auto mb-4 aspect-video w-full max-w-xl overflow-hidden rounded-2xl lg:rotate-2">
              {frames ? (
                <GamePreview frames={frames} title={caseStudy.title} still />
              ) : coverImageUrl ? (
                <Image
                  src={coverImageUrl}
                  alt={caseStudy.coverImage?.alt ?? caseStudy.title}
                  fill
                  preload
                  sizes="(max-width: 640px) 90vw, 576px"
                  className="bg-white object-contain"
                />
              ) : null}
            </div>
          ) : null}
        </div>
      </header>
      <div className="studio-shelf pt-10 pb-16 md:pt-16 md:pb-24">
        <Container className="grid items-start gap-12 lg:grid-cols-[2fr_1fr] lg:gap-16">
          <div className="min-w-0 space-y-10 wrap-anywhere">
            {description && description !== caseStudy.challenge && description !== caseStudy.positioning ? (
              <p className="studio-lead border-b-2 border-dashed border-[var(--border-default)] pb-8">
                {description}
              </p>
            ) : null}
            <ProseSection heading={labels.challenge} body={caseStudy.challenge} />
            <ProseSection heading={labels.solution} body={caseStudy.solution} />
            {showCreative ? (
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  {labels.creativeDirection}
                </h2>
                <div className="mt-3">
                  <PortableText blocks={caseStudy.creativeDirection!} />
                </div>
              </div>
            ) : null}
            {showGameplay && caseStudy.gameplay ? (
              <GameplaySection gameplay={caseStudy.gameplay} labels={labels} />
            ) : null}
            {showNarrative ? (
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  {labels.narrative}
                </h2>
                <div className="mt-3">
                  <PortableText blocks={caseStudy.narrative!} />
                </div>
              </div>
            ) : null}
            {showProcess ? (
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  {labels.process}
                </h2>
                <div className="mt-3">
                  <PortableText blocks={caseStudy.process!} />
                </div>
              </div>
            ) : null}
            {showTechnical && caseStudy.technicalDevelopment ? (
              <TechnicalSection technical={caseStudy.technicalDevelopment} labels={labels} />
            ) : null}
            <ProseSection heading={labels.impact} body={caseStudy.impact} />
            {caseStudy.lessonsLearned ? (
              <ProseSection heading={labels.lessonsLearned} body={caseStudy.lessonsLearned} />
            ) : null}
            {showCredits ? (
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  {labels.credits}
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                  {caseStudy.credits.map((credit, index) => (
                    <li key={credit._key ?? `${credit.name}-${index}`}>
                      <span className="font-medium text-[var(--text-primary)]">
                        {credit.name}
                      </span>
                      {credit.role ? ` — ${credit.role}` : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {showRecognition ? (
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  {labels.recognition}
                </h2>
                <ul className="mt-3 space-y-3 text-sm text-[var(--text-secondary)]">
                  {caseStudy.recognition.map((entry, index) => (
                    <li key={entry._key ?? `${entry.title}-${index}`}>
                      <p className="font-medium text-[var(--text-primary)]">{entry.title}</p>
                      <p>
                        {[entry.organization, entry.year].filter(Boolean).join(" · ")}
                      </p>
                      {entry.note ? <p>{entry.note}</p> : null}
                      {entry.url ? (
                        <a
                          href={entry.url}
                          className="text-sakura-ink underline-offset-2 hover:underline"
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {entry.url}
                        </a>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {showVideos ? (
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  {labels.videos}
                </h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {caseStudy.videos.map((video, index) => (
                    <li key={video._key ?? `${video.url}-${index}`}>
                      <a
                        href={video.url}
                        className="text-sakura-ink underline-offset-2 hover:underline"
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        {video.title || video.url}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {otherLinks.length > 0 ? (
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  {labels.links}
                </h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {otherLinks.map((link, index) => (
                    <li key={link._key ?? `${link.url}-${index}`}>
                      <a
                        href={link.url}
                        className="text-sakura-ink underline-offset-2 hover:underline"
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {(caseStudy.isPlaceholder || caseStudy.gallery.some((item) => getCmsImageUrl(item))) && (
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  {labels.gallery}
                </h2>
                <div className="mt-3">
                  <ProjectGallery gallery={caseStudy.gallery} />
                </div>
              </div>
            )}
          </div>

          <ProjectSidebar caseStudy={caseStudy} />
          <Link href={labels.backHref} {...externalTarget(labels.backHref)} className="studio-link lg:col-span-2">
            <ArrowLeft aria-hidden size={18} /> {labels.back}
          </Link>
        </Container>
      </div>
    </article>
  );
}
