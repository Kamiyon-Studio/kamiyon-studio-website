"use client";

import { ArrowRight, Gamepad2, Sparkle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";

import { Blossoms, Flowers, GardenHills } from "./Blossoms";
import { homeCopy } from "@/lib/cms/page-copy";
import { externalTarget } from "@/lib/cms/editor-link";
import styles from "./Garden.module.css";

function PixelHeart() {
  return (
    <svg className={styles.heart} viewBox="0 0 16 14" aria-hidden shapeRendering="crispEdges">
      <path fill="#511334" d="M2 0h5v1h2V0h5v2h2v5h-2v2h-2v2h-2v2H9v1H7v-1H6v-2H4V9H2V7H0V2h2z" />
      <path fill="#ff4684" d="M3 1h3v1h1v1h2V2h1V1h3v1h1v1h1v3h-2v2h-2v2H9v2H7v-2H5V8H3V6H1V3h1V2h1z" />
      <path fill="#d4145a" d="M13 6h2V3h-1v2h-2v2h-2v2H8v3h1v-2h2V8h2z" />
      <path fill="#fff" d="M3 3h2v1H4v1H3z" />
    </svg>
  );
}

function KamiChan({copy}: {copy: typeof homeCopy}) {
  const {greetings, mascot, greetingLabel} = copy;
  const [wave, setWave] = useState(0);
  useEffect(() => {
    if (!wave) return;
    const timeout = window.setTimeout(() => setWave(0), 2000);
    return () => window.clearTimeout(timeout);
  }, [wave]);

  return (
    <>
      <button
        type="button"
        className={styles.kami}
        aria-label={greetingLabel}
        onClick={() => setWave(n => n + 1)}
      >
        <Image
          src={mascot.url}
          alt={mascot.alt}
          width={1254}
          height={1254}
          preload
          unoptimized
        />
      </button>
      <div role="status" className={styles.reaction}>
        {wave > 0 && (
          <span key={wave}>
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} aria-hidden style={{ "--angle": `${i * 30}deg` } as CSSProperties}>
                {i % 2 ? <PixelHeart /> : <Sparkle fill="#ffdf5b" />}
              </i>
            ))}
            <b>{greetings[(wave - 1) % greetings.length]}</b>
          </span>
        )}
      </div>
    </>
  );
}

export function HeroBrand({copy = homeCopy}: {copy?: typeof homeCopy}) {
  return (
    <section id="home-hero" className={styles.garden} aria-label="Studio opening">
      <div className={styles.scene}>
        <GardenHills />
        <Blossoms branches petalCount={10} />
        <div className={styles.content}>
          <div className={styles.copy}>
            <h1>{copy.heroTitle} <br /><em className="hand">{copy.heroAccent}</em> <PixelHeart /></h1>
            <p>{copy.intro}</p>
            <div className={styles.actions}>
              <Link href={copy.explore.href} {...externalTarget(copy.explore.href)} className="studio-button studio-button--primary">
                <Gamepad2 aria-hidden /> {copy.explore.label}
              </Link>
              <Link href={copy.servicesLink.href} {...externalTarget(copy.servicesLink.href)} className="studio-link">
                {copy.servicesLink.label} <ArrowRight size={18} aria-hidden />
              </Link>
            </div>
          </div>
          <div className={styles.stage}>
            <svg className={styles.halo} viewBox="0 0 500 500" aria-hidden>
              <circle cx="250" cy="250" r="211" fill="#fff9ea" opacity=".81" />
              <circle cx="250" cy="250" r="229" fill="none" stroke="white" strokeWidth="3" strokeDasharray="4 10" strokeLinecap="round" />
              <Flowers blooms={[
                [96, 83, 33, "#ff8bb1"], [34, 332, 23, "white"],
                [374, 432, 44, "#ff709c"], [426, 396, 22, "#fff8f1"],
              ]} />
            </svg>
            <Sparkle className={styles.star} aria-hidden />
            <Sparkle className={styles.star} aria-hidden />
            <KamiChan copy={copy} />
          </div>
        </div>
      </div>
    </section>
  );
}
