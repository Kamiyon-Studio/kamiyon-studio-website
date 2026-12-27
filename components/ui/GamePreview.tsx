"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import "./game-preview.css";

export function GamePreview({ frames, title, alt, still = false }: {
  frames: readonly string[];
  title: string;
  alt?: string | null;
  still?: boolean;
}) {
  const root = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element || still || frames.length < 2 || !window.IntersectionObserver || !window.matchMedia) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let onScreen = false;
    const update = () => setVisible(onScreen && motion.matches && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [still, frames.length]);

  return (
    <span ref={root} className="game-preview">
      {(visible ? frames : frames.slice(0, 1)).map((name, index) => (
        <Image
          key={index + name}
          src={name.startsWith("/") || name.startsWith("https://") ? name : `/assets/game-previews/${name}.webp`}
          alt={index === 0 ? alt || `${title} title screen` : ""}
          unoptimized
          fill
          className={name.includes("chainy-friends") ? "object-contain bg-sky-100" : "object-cover"}
          style={name.includes("chainy-pier") ? { objectPosition: "84% center" } : undefined}
          onError={event => { event.currentTarget.hidden = true; }}
        />
      ))}
    </span>
  );
}
