import { Container } from "@/components/ui/Container";
import { WordPullUp } from "@/components/ui/WordPullUp";
import type { StorySection } from "@/lib/cms/types";
import { aboutDefaults } from "@/lib/cms/people-pages";

type OurStoryProps = {
  storySections: StorySection[];
  heading?: string;
};

export function OurStory({ storySections, heading = aboutDefaults.storyHeading }: OurStoryProps) {
  if (storySections.length === 0) {
    return null;
  }

  return (
    <section
      id="our-story"
      className="studio-shelf py-16 text-[var(--text-primary)] md:py-24"
      aria-labelledby="our-story-heading"
    >
      <Container className="max-w-6xl">
        <WordPullUp
          as="h2"
          id="our-story-heading"
          words={heading}
        />

        <div className="mt-10 grid grid-cols-1 gap-10 md:mt-14 md:grid-cols-2 md:gap-16">
          {storySections.map((section) => (
            <article key={section.title} className="min-w-0">
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)] md:text-2xl">
                {section.title}
              </h3>
              <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)] md:text-lg">
                {section.body}
              </p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
