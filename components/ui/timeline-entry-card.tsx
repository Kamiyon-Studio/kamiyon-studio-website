"use client";

import { ChevronDown } from "lucide-react";
import { useState, type JSX } from "react";

import { Flowers } from "@/components/sections/Blossoms";
import type { TimelineEntryV2 } from "@/lib/timeline";
import { cn } from "@/lib/utils";
import { timelineDefaults } from "@/lib/cms/people-pages";

import { TimelineEntryMedia } from "./timeline-entry-media";

export type TimelineEntryCardProps = {
  entry: TimelineEntryV2;
  labels?: typeof timelineDefaults;
  side: "left" | "right";
  /** WS-D scrolls to this id; WS-E supplies it. */
  anchorId?: string;
  className?: string;
};

export function TimelineEntryCard({
  entry,
  labels = timelineDefaults,
  side,
  anchorId,
  className,
}: TimelineEntryCardProps): JSX.Element {
  const [expanded, setExpanded] = useState(false);
  const isJoin = entry.entryType === "teamJoin";

  return (
    <li
      id={anchorId}
      data-timeline-entry-key={entry.key}
      data-timeline-year={entry.year}
      data-timeline-entry-type={entry.entryType}
      {...(isJoin && entry.rosterMember
        ? { "data-timeline-roster-id": entry.rosterMember.id }
        : {})}
      data-timeline-side={side}
      className={cn("relative pl-10 md:pl-0", className)}
    >
      <svg className="timeline-spine-node" viewBox="0 0 40 40" aria-hidden="true">
        <Flowers blooms={[[20, 20, 20, entry.planned ? "#ffcfdf" : "#ff82aa"]]} />
      </svg>

      <div className="grid grid-cols-1 items-center gap-7 md:grid-cols-2 md:gap-20">
        <article
          className={cn(
            "min-w-0",
            side === "left"
              ? "md:col-start-1 md:text-right"
              : "md:col-start-2 md:row-start-1 md:text-left",
          )}
        >
          <p className="timeline-date" data-testid={`timeline-year-inline-${entry.key}`}>
            {entry.date ? (
              <time dateTime={entry.date}>{entry.dateLabel}</time>
            ) : (
              <span>{entry.dateLabel}</span>
            )}
            {!entry.dateLabel.includes(entry.year) && ` ${entry.year}`}
          </p>

          {entry.planned ? (
            <p className="mt-2 text-sm font-semibold text-sakura-ink">
              {labels.plannedLabel}
            </p>
          ) : null}
          {isJoin && entry.rosterMember?.role ? (
            <p
              className="mt-2 text-xs font-semibold tracking-[0.14em] text-sakura-ink uppercase"
              data-testid={`timeline-role-eyebrow-${entry.key}`}
            >
              {entry.rosterMember.role}
            </p>
          ) : null}

          <h3
            className={cn(
              "mt-4 font-display text-2xl leading-tight font-extrabold md:text-3xl",
              isJoin && "uppercase",
            )}
          >
            {entry.title}
          </h3>

          <p
            className={cn(
              "mt-3 text-base leading-relaxed text-[var(--text-secondary)]",
              !expanded && "line-clamp-3",
            )}
          >
            {entry.body}
          </p>

          <button
            type="button"
            className="timeline-expand mt-3"
            aria-expanded={expanded}
            aria-label={
              expanded
                ? `${labels.collapseLabel} about ${entry.title}`
                : `${labels.expandLabel} about ${entry.title}`
            }
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? labels.collapseLabel : labels.expandLabel}
            <ChevronDown size={17} strokeWidth={3} aria-hidden="true" />
          </button>
        </article>
        <TimelineEntryMedia
          images={entry.images}
          entryKey={entry.key}
          className={side === "right" ? "md:col-start-1 md:row-start-1 md:ml-auto" : undefined}
        />
      </div>
    </li>
  );
}
