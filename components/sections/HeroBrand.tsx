"use client";

import { ArrowRight, Gamepad2, Sparkle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";

import { Blossoms, Flowers } from "./Blossoms";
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

function GardenHills() {
  return (
    <svg className={styles.hills} viewBox="0 0 1440 230" preserveAspectRatio="none" aria-hidden>
      <path fill="#f9a0bd" opacity=".56" d="M0 36Q188 53 303 158Q584 63 856 138T1440 29V230H0Z" />
      <path fill="#ff9ec3" d="M0 93Q234 87 500 207Q819 69 1071 124Q1242 68 1440 145V230H0Z" />
      <path fill="#f57ca5" d="M0 132Q187 30 409 190Q647 91 873 202Q1270 23 1440 84V230H0Z" />
      <path fill="#ffbacc" d="M0 107Q134 70 420 198Q720 114 1060 177Q1307 70 1440 121V230H0Z" />
      <path fill="var(--bg-primary)" d="M0 162Q193 111 430 185Q669 155 902 186Q1244 113 1440 161V230H0Z" />
      <Flowers blooms={[
        [26, 144, 24, "#fff5fb"], [91, 162, 17, "#ffdee9"], [157, 153, 17, "#ff789e"],
        [207, 144, 13, "#fff5fb"], [286, 171, 24, "#ffdee9"], [382, 162, 17, "#ff789e"],
        [686, 144, 13, "#fff5fb"], [810, 144, 17, "#ffdee9"], [1086, 171, 24, "#ff789e"],
        [1205, 144, 13, "#fff5fb"], [1254, 153, 17, "#ffdee9"], [1317, 144, 17, "#ff789e"],
        [1404, 144, 24, "#fff5fb"],
      ]} />
    </svg>
  );
}

const greetings = ["Let’s play!", "Hi there!", "Yay!"];

function KamiChan() {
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
        aria-label="Say hi to Kami-chan"
        onClick={() => setWave(n => n + 1)}
      >
        <Image
          src="/assets/characters/kami-chan.webp"
          alt="Kami-chan, Kamiyon Studio’s mascot, waving with a game controller"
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

export function HeroBrand() {
  return (
    <section id="home-hero" className={styles.garden} aria-label="Studio opening">
      <div className={styles.scene}>
        <GardenHills />
        <Blossoms branches petalCount={10} />
        <div className={styles.content}>
          <div className={styles.copy}>
            <h1>Games with <br /><em className="hand">heart.</em> <PixelHeart /></h1>
            <p>
              We’re Kamiyon Studio, an indie team in the Philippines making
              original games and creating playful experiences for clients.
            </p>
            <div className={styles.actions}>
              <Link href="/games" className="studio-button studio-button--primary">
                <Gamepad2 aria-hidden /> Explore games
              </Link>
              <Link href="/services" className="studio-link">
                Our services <ArrowRight size={18} aria-hidden />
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
            <KamiChan />
          </div>
        </div>
      </div>
    </section>
  );
}
