import { Timeline } from "@/components/ui/timeline";
import type { TimelineEntryV2 } from "@/lib/timeline";
import type { timelineDefaults } from "@/lib/cms/people-pages";

export type StoryTimelineProps = {
  heading: string;
  summary: string;
  entries: TimelineEntryV2[];
  labels?: typeof timelineDefaults;
};

/**
 * About-page wrapper around the reusable Timeline primitive.
 * Does not wrap itself in AnimatedSection — scroll ownership stays with GSAP.
 */
export function StoryTimeline({ heading, summary, entries, labels }: StoryTimelineProps) {
  return (
    <Timeline
      id="timeline"
      heading={heading}
      summary={summary}
      entries={entries}
      labels={labels}
    />
  );
}
