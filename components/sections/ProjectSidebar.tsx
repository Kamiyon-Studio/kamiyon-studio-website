import Link from "next/link";
import { Button } from "@/components/ui/Button";
import type { CaseStudy } from "@/lib/cms/types";
import { externalTarget } from "@/lib/cms/editor-link";
import { projectDetailDefaults } from "@/lib/portfolio/detail-labels";
import {
  getPortfolioProjectTypeLabel,
  getPortfolioStatusLabel,
} from "@/lib/portfolio/case-study";
import {
  getPortfolioServiceHref,
  getPortfolioServiceLabel,
} from "@/lib/portfolio/service-labels";

type ProjectSidebarProps = {
  caseStudy: CaseStudy;
};

function formatPublishedDate(publishedAt: string | undefined): string | null {
  if (!publishedAt) {
    return null;
  }

  const date = new Date(publishedAt);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toLocaleDateString("en-US", { year: "numeric", month: "long" });
}

export function ProjectSidebar({ caseStudy }: ProjectSidebarProps) {
  const labels = caseStudy.detailLabels ?? projectDetailDefaults;
  const original = caseStudy.projectType === "original-ip";
  const publishedLabel = formatPublishedDate(caseStudy.publishedAt);
  const serviceLabel = labels.serviceName || getPortfolioServiceLabel(caseStudy.serviceType);
  const serviceHref = labels.serviceHref || getPortfolioServiceHref(caseStudy.serviceType);
  const ownerLabel = original ? labels.studio : labels.client;
  const projectTypeLabel = getPortfolioProjectTypeLabel(caseStudy.projectType);
  const statusLabel = caseStudy.status
    ? getPortfolioStatusLabel(caseStudy.status)
    : undefined;
  const ctaLabel = original ? labels.contactStudio : labels.contactClient;

  return (
    <aside className="rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-sm)]">
      <dl className="space-y-4 text-sm">
        <div>
          <dt className="font-medium text-[var(--text-muted)]">{ownerLabel}</dt>
          <dd className="mt-1 text-[var(--text-primary)]">{caseStudy.clientName}</dd>
        </div>
        {projectTypeLabel ? (
          <div>
            <dt className="font-medium text-[var(--text-muted)]">{labels.type}</dt>
            <dd className="mt-1 text-[var(--text-primary)]">{projectTypeLabel}</dd>
          </div>
        ) : null}
        {statusLabel ? (
          <div>
            <dt className="font-medium text-[var(--text-muted)]">{labels.status}</dt>
            <dd className="mt-1 text-[var(--text-primary)]">{statusLabel}</dd>
          </div>
        ) : null}
        {caseStudy.developmentPeriod ? (
          <div>
            <dt className="font-medium text-[var(--text-muted)]">{labels.period}</dt>
            <dd className="mt-1 text-[var(--text-primary)]">{caseStudy.developmentPeriod}</dd>
          </div>
        ) : null}
        {serviceLabel && serviceHref ? (
          <div>
            <dt className="font-medium text-[var(--text-muted)]">{labels.service}</dt>
            <dd className="mt-1">
              <Link
                href={serviceHref}
                {...externalTarget(serviceHref)}
                className="text-[var(--text-primary)] transition-colors hover:text-sakura-ink focus-visible:outline-offset-2"
              >
                {serviceLabel}
              </Link>
            </dd>
          </div>
        ) : null}
        {caseStudy.industry ? (
          <div>
            <dt className="font-medium text-[var(--text-muted)]">{labels.industry}</dt>
            <dd className="mt-1">
              <Link
                href={labels.industryHref}
                {...externalTarget(labels.industryHref)}
                className="text-[var(--text-primary)] transition-colors hover:text-sakura-ink focus-visible:outline-offset-2"
              >
                {caseStudy.industry}
              </Link>
            </dd>
          </div>
        ) : null}
        {publishedLabel ? (
          <div>
            <dt className="font-medium text-[var(--text-muted)]">{labels.published}</dt>
            <dd className="mt-1 text-[var(--text-primary)]">{publishedLabel}</dd>
          </div>
        ) : null}
      </dl>

      <Button href={labels.contactHref} variant="primary" className="mt-6 w-full">
        {ctaLabel}
      </Button>
    </aside>
  );
}
