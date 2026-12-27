"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";
import { aboutDefaults } from "@/lib/cms/people-pages";

import "./TeamMarquee.css";

export type TeamProfile = {
  id: string | number;
  title: string;
  description?: string;
  imageSrc: string;
  imageAlt?: string;
  href?: string;
  meta?: string;
};

const HOLD_MS = 2_000;

export function TeamMarquee({ items, children, profileLabel = aboutDefaults.profileLabel }: {
  items: TeamProfile[];
  children?: ReactNode;
  profileLabel?: string;
}) {
  const [profile, setProfile] = useState<TeamProfile | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [viewport, carousel] = useEmblaCarousel({
    align: "start",
    duration: 20,
    loop: true,
    watchFocus: false,
    watchDrag: api => api.scrollSnapList().length > 1,
  });
  const reduceMotion = useReducedMotion();
  const [first, setFirst] = useState(0);
  const [canBrowse, setCanBrowse] = useState(false);
  const [inView, setInView] = useState(false);
  const [moving, setMoving] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const paused = !canBrowse || !inView || reduceMotion || moving || hovered || focused || touching || !!profile;

  useEffect(() => {
    if (!carousel) return;

    const select = () => setFirst(carousel.selectedScrollSnap());
    const move = () => setMoving(true);
    const settle = () => setMoving(false);
    const reset = () => {
      select();
      settle();
      setCanBrowse(carousel.scrollSnapList().length > 1);
    };
    const observer = new IntersectionObserver(([entry]) => setInView(!!entry?.isIntersecting));
    observer.observe(carousel.rootNode());
    const frame = requestAnimationFrame(reset);
    carousel.on("select", select).on("scroll", move).on("settle", settle).on("reInit", reset);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      carousel.off("select", select).off("scroll", move).off("settle", settle).off("reInit", reset);
    };
  }, [carousel]);

  // Start a fresh reading interval only after the slide or interaction has ended.
  useEffect(() => {
    if (!carousel || paused) return;
    const timer = window.setTimeout(() => carousel.scrollNext(), HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [carousel, paused, first]);

  useEffect(() => {
    if (profile) dialog.current?.showModal();
  }, [profile]);

  if (!items.length) return null;

  return (
    <>
      <div
        role="group"
        aria-label="Team portraits"
        aria-roledescription="carousel"
        className="team-marquee"
        data-testid="team-marquee"
        style={{ "--people": items.length } as CSSProperties}
        onPointerEnter={event => { if (event.pointerType !== "touch") setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
        onTouchStart={() => setTouching(true)}
        onTouchEnd={event => setTouching(event.touches.length > 0)}
        onTouchCancel={() => setTouching(false)}
      >
        {children}
        <div className="team-stage">
          <div className="team-viewport" ref={viewport}>
            <div className="team-track">
              {items.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-haspopup="dialog"
                  className="team-card"
                  onFocus={event => {
                    if (!carousel) return;
                    const bounds = carousel.rootNode().getBoundingClientRect();
                    const card = event.currentTarget.getBoundingClientRect();
                    if (card.left >= bounds.left - 1 && card.right <= bounds.right + 1) return;
                    // Tab past the right edge by one portrait, keeping the others in place.
                    const columns = Math.round(bounds.width / card.width);
                    const next = (carousel.selectedScrollSnap() + columns) % items.length;
                    if (index === next) carousel.scrollNext(true);
                    else carousel.scrollTo(index, true);
                  }}
                  onKeyDown={event => {
                    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                    event.preventDefault();
                    const step = event.key === "ArrowRight" ? 1 : -1;
                    carousel?.slideNodes()[(index + step + items.length) % items.length]?.focus();
                  }}
                  onClick={event => {
                    event.currentTarget.focus({ preventScroll: true });
                    setProfile(item);
                  }}
                >
                  <span className="team-print">
                    <span className="team-photo">
                      <Image src={item.imageSrc} width={337} height={508} alt="" unoptimized draggable={false} />
                      <Plus aria-hidden strokeWidth={3} />
                    </span>
                    <strong>{item.title}</strong>{" "}
                    <span className="team-role">{item.meta}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="team-platform" aria-hidden="true" />
        {canBrowse && (
          <div className="team-controls">
            <button type="button" aria-label="Previous team member" onClick={() => carousel?.scrollPrev(reduceMotion)}>
              <ArrowLeft aria-hidden strokeWidth={2.5} />
            </button>
            <span aria-hidden="true">{first + 1} / {items.length}</span>
            <span className="sr-only" aria-live={focused ? "polite" : "off"}>{items[first]?.title}</span>
            <button type="button" aria-label="Next team member" onClick={() => carousel?.scrollNext(reduceMotion)}>
              <ArrowRight aria-hidden strokeWidth={2.5} />
            </button>
          </div>
        )}
      </div>
      <dialog
        className="team-profile"
        ref={dialog}
        aria-labelledby="team-name"
        onClose={() => setProfile(null)}
        onKeyDown={event => {
          if (event.key !== "Tab") return;
          const first = event.currentTarget.querySelector("button")!;
          const last = event.currentTarget.querySelector("a") ?? first;
          if (event.target === (event.shiftKey ? first : last)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
          }
        }}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="team-bio">
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close profile">
            <X aria-hidden />
          </button>
          {profile && (
            <>
              <Image src={profile.imageSrc} width={337} height={508} alt={profile.imageAlt ?? ""} unoptimized />
              <div>
                <p className="team-role">{profile.meta}</p>
                <h3 id="team-name">{profile.title}</h3>
                {profile.description && <p>{profile.description}</p>}
                {profile.href && (
                  <a href={profile.href} target="_blank" rel="noopener noreferrer" className="studio-button studio-button--primary">
                    {profileLabel} <ArrowUpRight aria-hidden />
                  </a>
                )}
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
