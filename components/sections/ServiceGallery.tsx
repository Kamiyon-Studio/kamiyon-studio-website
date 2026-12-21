"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

import { serviceGameSamples } from "./service-game-samples";

type Selection = { index: number; trigger: "hover" | "focus" | "click" };

export function ServiceGallery() {
  const gallery = useRef<HTMLDivElement>(null);
  const details = useRef<HTMLDivElement>(null);
  const id = useId();
  const [active, setActive] = useState<Selection | null>(null);

  useEffect(() => {
    // A visible tile can put its note just past the edge of a phone screen.
    if (active && active.trigger !== "hover") {
      details.current?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    }
  }, [active]);

  useEffect(() => {
    function dismissOutside(event: Event) {
      if (!gallery.current?.contains(event.target as Node)) setActive(null);
    }
    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setActive(null);
    }

    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, []);

  return (
    <div
      ref={gallery}
      className="service-gallery"
      onPointerLeave={() => {
        if (active?.trigger === "hover") setActive(null);
      }}
    >
      {serviceGameSamples.map((game, index) => {
        const selected = active?.index === index;
        const detailsId = `${id}-game-${index}`;
        return (
          <div key={game.title} className="service-game">
            <button
              type="button"
              aria-label={game.title}
              aria-expanded={selected}
              aria-describedby={detailsId}
              onPointerEnter={(event) => {
                if (!selected && event.pointerType === "mouse") setActive({ index, trigger: "hover" });
              }}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible")) setActive({ index, trigger: "focus" });
              }}
              onClick={() => {
                setActive(selected && active.trigger === "click" ? null : { index, trigger: "click" });
              }}
            >
              <span>{game.title}</span>
              <Image
                src={game.image}
                alt=""
                fill
                unoptimized
                onError={(event) => { event.currentTarget.hidden = true; }}
              />
            </button>
            <div
              ref={selected ? details : undefined}
              className="service-game-details"
              role="tooltip"
              id={detailsId}
              hidden={!selected}
            >
              <strong aria-hidden>{game.title}</strong>
              <b>{game.type}</b>
              <p>{game.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
