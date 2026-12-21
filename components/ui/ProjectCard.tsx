import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { EclipseCover } from "@/components/sections/GameChapters";
import { Badge } from "@/components/ui/Badge";
import { getCmsImageUrl } from "@/lib/cms/image";
import type { CaseStudy } from "@/lib/cms/types";
import { getPortfolioCardDescription } from "@/lib/portfolio/case-study";
import { getPortfolioServiceLabel } from "@/lib/portfolio/service-labels";

type ProjectCardProps = {
  caseStudy: CaseStudy;
};

export function ProjectCard({ caseStudy }: ProjectCardProps) {
  const coverImageUrl = getCmsImageUrl(caseStudy.coverImage);
  const serviceLabel = getPortfolioServiceLabel(caseStudy.serviceType);
  const description = getPortfolioCardDescription(caseStudy);
  const isOriginalIp = caseStudy.projectType === "original-ip";
  const client = !isOriginalIp && !caseStudy.isPlaceholder && caseStudy.clientName;

  return (
      <Link
        href={`/portfolio/${caseStudy.slug.current}`}
        className="studio-project group flex h-full min-h-min flex-col focus-visible:outline-offset-2"
      >
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-[var(--bg-accent)]">
          {coverImageUrl ? (
            <Image
              src={coverImageUrl}
              alt={caseStudy.coverImage?.alt ?? caseStudy.title}
              fill
              sizes="(min-width: 1152px) 526px, (min-width: 640px) 46vw, 94vw"
              className="bg-white object-contain"
            />
          ) : caseStudy.slug.current === "eclipse" ? (
            <EclipseCover />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center p-6 text-center font-display text-2xl text-sakura-ink"
              aria-hidden="true"
            >
              {caseStudy.title}
            </div>
          )}
          {caseStudy.isPlaceholder ? (
            <Badge variant="placeholder" className="absolute left-4 top-4">
              Placeholder
            </Badge>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-1 flex-col pt-5">
          <h2 className="wrap-anywhere text-[var(--text-primary)]">
            {caseStudy.title}
          </h2>
          <p className="mt-2 text-sm font-semibold text-sakura-ink">
            {client ? `Client · ${client}` : [serviceLabel, isOriginalIp && "Original IP"].filter(Boolean).join(" · ")}
          </p>
          <p className="mt-2 line-clamp-3 leading-relaxed text-[var(--text-secondary)]">
            {description}
          </p>
          <span className="mt-auto inline-flex items-center gap-2 pt-4 font-semibold group-hover:text-sakura-ink">
            View case study <ArrowUpRight aria-hidden size={18} />
          </span>
        </div>
      </Link>
  );
}
