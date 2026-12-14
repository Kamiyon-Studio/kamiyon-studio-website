"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowDown, Pause, Play } from "lucide-react";
import { useGsapContext } from "@/hooks/useGsapContext";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap } from "@/lib/gsap";
import { SITE_MOTTO } from "@/lib/seo/constants";

const hydrated = () => () => {};
const base = process.env.NEXT_PUBLIC_R2_PUBLIC_BASE_URL || "https://media.kamiyonstudio.com";
const film = base.replace(/\/$/, "") + "/site/hero/parallax/v3";

export function HeroBrand() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const ready = useSyncExternalStore(hydrated, () => true, () => false);
  const reduced = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const showFilm = ready && !reduced && !failed;

  useGsapContext(root, () => {
    if (!ready || reduced) return;
    gsap.from(".film-title > *", {
      y: 30, opacity: 0, duration: 0.85, stagger: 0.16, ease: "power3.out",
      clearProps: "transform,opacity",
    });
    for (const section of document.querySelectorAll(".studio-opening, .studio-work, .studio-services")) {
      gsap.from(section.children, {
        y: 24, opacity: 0.25, duration: 0.7, stagger: 0.1, ease: "power2.out",
        scrollTrigger: { trigger: section, start: "top 92%", once: true },
        clearProps: "transform,opacity",
      });
    }
  }, [ready, reduced]);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    let visible = false;
    let active = true;
    const sync = () => {
      if (paused || document.hidden || !visible) player.pause();
      else void player.play().catch((error) => {
        if (active && error.name !== "AbortError") setPaused(true);
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(player);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      active = false;
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [showFilm, paused]);

  return (
    <section id="home-hero" ref={root} aria-label="Studio opening" data-nav-theme="dark"
      style={{ backgroundImage: "url(" + film + "/fallback.avif)" }}>
      {showFilm && (
        <video ref={video} muted playsInline loop preload="none" aria-hidden="true"
          src={film + "/homepage.mp4"} onError={() => setFailed(true)} />
      )}
      <div className="film-title">
        <h1>KAMIYON STUDIO</h1>
        <p>{SITE_MOTTO}</p>
      </div>
      <a href="#studio" aria-label="Explore the studio"><ArrowDown aria-hidden /></a>
      {showFilm && (
        <button type="button" aria-label={paused ? "Resume background video" : "Pause background video"}
          onClick={() => setPaused(!paused)}>
          {paused ? <Play size={18} aria-hidden /> : <Pause size={18} aria-hidden />}
        </button>
      )}
    </section>
  );
}
