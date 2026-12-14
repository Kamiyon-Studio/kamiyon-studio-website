"use client";

import { useMemo } from "react";

import { ScrollMarker } from "@/components/ui/ScrollMarker";
import { useSectionSpy } from "@/hooks/useSectionSpy";
import { HOME_SECTION_NAV } from "@/lib/home/section-nav";
import { scrollToNavTarget } from "@/lib/navigation/same-route-scroll";

export function HomeScrollMarker({ sections = HOME_SECTION_NAV }: {
  sections?: typeof HOME_SECTION_NAV;
}) {
  const ids = useMemo(() => sections.map(({ id }) => id), [sections]);
  const activeIndex = useSectionSpy(ids);

  function scrollToSection(index: number) {
    const targetId = ids[index];
    if (!targetId) return;

    scrollToNavTarget({ pathname: null, hash: `#${targetId}` });
  }

  return (
    <aside
      aria-label="Page sections"
      className="pointer-events-none fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 lg:block"
    >
      <div className="pointer-events-auto">
        <ScrollMarker
          items={sections}
          activeIndex={activeIndex}
          onItemClick={scrollToSection}
        />
      </div>
    </aside>
  );
}
