import type { CSSProperties } from "react";

import { Container } from "@/components/ui/Container";
import { LaurelBadge } from "@/components/ui/laurel-badge";
import type { Award } from "@/lib/cms/types";

type RecognitionAwardsProps = {
  awards: Award[];
  eyebrow?: string;
  heading?: string;
  summary?: string;
};

export function RecognitionAwards({
  awards,
  eyebrow = "Recognition",
  heading = "Awards",
  summary,
}: RecognitionAwardsProps) {
  if (awards.length === 0) {
    return null;
  }

  return (
    <section
      id="home-recognition"
      data-nav-theme="dark"
      aria-labelledby="home-recognition-heading"
      tabIndex={awards.length >= 4 ? 0 : undefined}
      className="scroll-mt-4 bg-[var(--bg-secondary)] py-16 md:py-24"
    >
      <Container>
        <h2 id="home-recognition-heading">
          {heading === "Awards & recognition" ? (
            <>Awards &amp; <span className="hand">recognition.</span></>
          ) : heading}
        </h2>
        {eyebrow && <p className="mt-3 text-sakura-ink">{eyebrow}</p>}
        {summary && <p className="mt-4 text-[var(--text-secondary)] md:text-lg">{summary}</p>}
      </Container>
      <ul
        className="studio-marquee"
        data-testid="recognition-grid"
        style={{ "--items": awards.length } as CSSProperties}
      >
        {awards.map((award, index) => (
          <li key={award.id} style={{ "--index": index } as CSSProperties}>
            <LaurelBadge
              label={award.label}
              title={award.title}
              organization={award.organization}
              year={award.year}
              isPlaceholder={award.isPlaceholder}
              placeholderLabel={award.placeholderLabel}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
