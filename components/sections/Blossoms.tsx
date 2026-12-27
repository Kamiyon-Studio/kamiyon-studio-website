import { useId } from "react";

import styles from "./Garden.module.css";

type Bloom = [x: number, y: number, radius: number, color: string];

// Reuse one blossom drawing per SVG, even when several scenes share a page.
export function Flowers({ blooms }: { blooms: Bloom[] }) {
  const id = useId();

  return (
    <>
      <defs>
        <g id={id}>
          {[0, 72, 144, 216, 288].map(angle => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path d="M0 2C-23 -11 -27 -44 -6 -48L0 -40 6 -48C27 -44 23 -11 0 2" />
              <path d="M0 -2L-6 -22 0 -16 6 -22Z" fill="#fd609e" opacity=".35" />
              <circle r="2.4" cy="-13" fill="#e95389" />
            </g>
          ))}
          <circle r="8" fill="#ffbd45" />
          <circle r="4" fill="#ffef9c" />
        </g>
      </defs>
      {blooms.map(([x, y, radius, color]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${radius / 50}) rotate(${x % 90})`}>
          <use href={`#${id}`} fill={color} className={styles.bloom} />
        </g>
      ))}
    </>
  );
}

export function GardenHills() {
  return (
    <svg className={styles.hills} viewBox="0 0 1440 230" preserveAspectRatio="none" aria-hidden>
      <path fill="#f9a0bd" opacity=".56" d="M0 36Q188 53 303 158Q584 63 856 138T1440 29V230H0Z" />
      <path fill="#ff9ec3" d="M0 93Q234 87 500 207Q819 69 1071 124Q1242 68 1440 145V230H0Z" />
      <path fill="#f57ca5" d="M0 132Q187 30 409 190Q647 91 873 202Q1270 23 1440 84V230H0Z" />
      <path fill="#ffbacc" d="M0 107Q134 70 420 198Q720 114 1060 177Q1307 70 1440 121V230H0Z" />
      <path fill="var(--bg-primary)" d="M0 162Q193 111 430 185Q669 155 902 186Q1244 113 1440 161V230H0Z" />
      <g>
        <Flowers blooms={[
          [26, 144, 24, "#fff5fb"], [91, 162, 17, "#ffdee9"], [157, 153, 17, "#ff789e"],
          [207, 144, 13, "#fff5fb"], [286, 171, 24, "#ffdee9"], [382, 162, 17, "#ff789e"],
          [686, 144, 13, "#fff5fb"], [810, 144, 17, "#ffdee9"], [1086, 171, 24, "#ff789e"],
          [1205, 144, 13, "#fff5fb"], [1254, 153, 17, "#ffdee9"], [1317, 144, 17, "#ff789e"],
          [1404, 144, 24, "#fff5fb"],
        ]} />
      </g>
    </svg>
  );
}

function Branch() {
  return (
    <svg className={styles.branch} viewBox="0 0 400 290">
      <path fill="#a05169" d="M400 260Q302 117 157 97Q89 62 6 85Q85 55 145 82Q103 58 88 0Q124 66 197 91Q232 99 265 116Q235 74 230 27Q253 107 316 135L400 194Z" />
      <path fill="#87bd7c" d="M246 99Q227 13 296 9Q287 75 246 99M82 80Q45 34 2 58Q31 88 82 80M296 150Q227 116 215 171Q263 196 296 150M355 220Q310 244 302 277Q344 275 355 220" />
      <path fill="#afd37f" d="M78 74Q43 122 72 135Q107 116 78 74M183 87Q166 39 203 16Q208 69 183 87M351 171Q330 86 375 87Q386 148 351 171" />
      <Flowers blooms={[
        [97, 68, 29, "#ff91b3"], [145, 89, 49, "#fff5fa"], [115, 30, 26, "#ffbdd3"],
        [221, 103, 38, "#ff8eb2"], [279, 98, 53, "#ffb8d9"], [313, 154, 53, "#fff9f8"],
        [361, 216, 47, "#ff96bb"], [384, 129, 41, "#ffe9f2"],
      ]} />
    </svg>
  );
}

export function Blossoms({ branches = false, petalCount = 0 }: {
  branches?: boolean;
  petalCount?: number;
}) {
  if (!branches && !petalCount) return null;

  return (
    <div className={styles.blossoms} aria-hidden="true">
      {branches && <><Branch /><Branch /></>}
      {petalCount > 0 && (
        <div className={styles.petals}>
          {Array.from({ length: petalCount }, (_, i) => (
            <i key={i} style={{
              left: `${(i + 0.25) * 100 / petalCount}%`,
              width: (i % 4 + 2) * 5,
              // Static arrangement when animations are disabled.
              transform: `translateY(${i * 31 % 88 + 6}cqh) rotate(${i * 19 % 180}deg)`,
              animationDuration: `${8 + i % 5 * 1.2}s`,
              animationDelay: `${-1.2 - i * 2.7}s`,
            }} />
          ))}
        </div>
      )}
    </div>
  );
}
