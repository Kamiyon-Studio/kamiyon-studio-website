"use client";

import Image from "next/image";
import type { JSX } from "react";

import type { RosterMember, YearRailItem } from "@/lib/timeline";
import { getInitials } from "@/lib/team/initials";
import { cn } from "@/lib/utils";
import { timelineDefaults } from "@/lib/cms/people-pages";

export type TimelineAsideProps = {
  rail: YearRailItem[];
  activeYear: string | null;
  roster: RosterMember[];
  labels?: typeof timelineDefaults;
  onYearSelect: (item: YearRailItem) => void;
  className?: string;
};

export function TimelineAside({
  rail,
  activeYear,
  roster,
  labels = timelineDefaults,
  onYearSelect,
  className,
}: TimelineAsideProps): JSX.Element {
  return (
    <aside
      data-testid="timeline-year-rail"
      className={cn("hidden xl:block", className)}
      aria-label="Timeline aside"
    >
      <div className="sticky top-28 space-y-7">
        <nav aria-label="Timeline years" className="timeline-years grid gap-3">
          {rail.map((item) => {
            const isActive = item.year === activeYear;
            return (
              <button
                key={item.year}
                type="button"
                aria-current={isActive ? "true" : undefined}
                onClick={() => onYearSelect(item)}
              >
                {item.year}
              </button>
            );
          })}
        </nav>

        <div data-testid="timeline-roster" className="border-t-2 border-dashed border-[#ec91aa] pt-5">
          <p className="hand text-2xl">
            {labels.rosterHeading}
          </p>

          {roster.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--text-muted)]">
              {labels.rosterEmpty}
            </p>
          ) : (
            <ul className="mt-4 grid list-none grid-cols-3 gap-2 p-0">
              {roster.map((member) => (
                <li key={member.id} className="min-w-0">
                  <div
                    {...(member.photo?.src
                      ? {}
                      : {
                          role: "img" as const,
                          "aria-label": `${member.name}${member.role ? `, ${member.role}` : ""}`,
                        })}
                    className="relative aspect-square min-h-11 overflow-hidden rounded-full border-2 border-white bg-[var(--bg-secondary)] shadow-[0_3px_0_#ff91ae]"
                    title={`${member.name}${member.role ? ` — ${member.role}` : ""}`}
                  >
                    {member.photo?.src ? (
                      <Image
                        src={member.photo.src}
                        alt={member.photo.alt || member.name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : (
                      <div
                        className="flex h-full w-full items-center justify-center"
                        aria-hidden="true"
                      >
                        <span className="font-display text-sm font-bold text-sakura-ink">
                          {getInitials(member.name)}
                        </span>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </aside>
  );
}
