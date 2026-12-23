import type { ReactElement, ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { GardenHills } from "./Blossoms";

type Scene = "controller" | "postcard" | "album" | "journal" | "handheld";

export type PageOpeningHeroProps = {
  id: string;
  title: ReactNode;
  ariaLabel: string;
  description?: string;
  illustration?: Scene | ReactElement;
  children?: ReactNode;
};

function Illustration({ scene }: { scene: Scene }) {
  return (
    <svg className="studio-illustration" viewBox="0 0 400 320" aria-hidden="true">
      <circle cx="200" cy="160" r="140" fill="#fff7e7" />
      <circle cx="200" cy="160" r="151" fill="none" stroke="white" strokeWidth="3" strokeDasharray="5 10" strokeLinecap="round" />
      <g className="illustration-toy" strokeLinejoin="round" strokeLinecap="round">
        {scene === "handheld" && (
          <g transform="rotate(12 200 160)">
            <rect x="110" y="44" width="180" height="241" rx="28" fill="#bb3f70" />
            <rect x="110" y="34" width="180" height="240" rx="28" fill="#ff8db5" />
            <path d="M118 66q0-24 23-24h115" stroke="#ffdee6" strokeWidth="6" fill="none" />
            <rect x="127" y="53" width="146" height="119" rx="15" fill="#633251" />
            <rect x="137" y="62" width="126" height="92" rx="8" fill="#abe7f8" />
            <path d="M147 89h18V71m72 72h16v-16" stroke="#e2fcff" strokeWidth="5" fill="none" />
            <path d="M170 89h10v-8h12v8h16v-8h12v8h10v18h-10v10h-10v10h-6v7h-8v-7h-6v-10h-10v-10h-10Z" fill="#e33771" />
            <path d="M182 98v-7h8" stroke="white" strokeWidth="5" fill="none" />
            <path d="M147 187h16v16h16v16h-16v16h-16v-16h-16v-16h16z" fill="#663451" />
            <circle cx="221" cy="218" r="13" fill="#bd4a69" />
            <circle cx="221" cy="214" r="13" fill="#ffe471" />
            <circle cx="255" cy="202" r="13" fill="#bd4a69" />
            <circle cx="255" cy="198" r="13" fill="#fff5ef" />
            <path d="M176 252h13m10 0h13" stroke="#ab3864" strokeWidth="7" />
          </g>
        )}
        {scene === "controller" && (
          <g transform="rotate(-12 200 160)">
            <path fill="#a74468" d="M105 96q7-24 50-12l-3 20h-50zM295 96q-7-24-50-12l3 20h50z"/>
            <path fill="#c94472" d="M128 94h144q52 0 66 79l9 41c7 50-33 73-62 40l-38-45h-94l-38 45c-29 33-69 10-62-40l9-41q14-79 66-79"/>
            <path fill="#ff88ac" d="M128 91h144q52 0 66 77l9 35c7 44-31 67-62 33l-38-42h-94l-38 42c-31 34-69 11-62-33l9-35q14-77 66-77"/>
            <rect x="79" y="91" width="242" height="101" rx="51" fill="#ffcedc"/>
            <path d="M94 122q12-23 43-23h130" stroke="white" strokeWidth="6" fill="none"/>
            <path fill="#67304f" d="M121 116h18v19h19v18h-19v19h-18v-19h-19v-18h19z"/>
            <path d="M107 140h19v-19" stroke="#ad728a" strokeWidth="4" fill="none"/>
            <g>
              <circle cx="252" cy="153" r="15" fill="#ba634c"/>
              <circle cx="252" cy="149" r="15" fill="#ffc741"/>
              <circle cx="248" cy="143" r="4" fill="#fff5b3"/>
            </g>
            <circle cx="285" cy="134" r="15" fill="#ae1347"/>
            <circle cx="285" cy="130" r="15" fill="#ff477f"/>
            <circle cx="281" cy="124" r="4" fill="#ffbed5"/>
            <path d="M187 163h9m9 0h9" stroke="#9e5271" strokeWidth="6" />
          </g>
        )}
        {scene === "postcard" && (
          <g transform="rotate(9 200 160)">
            <path fill="#da527b" d="M79 132 190 46q10-9 20 0l111 86v117H79z" />
            <g>
              <rect x="105" y="72" width="190" height="149" rx="10" fill="white" />
              <path stroke="#ffc6d7" strokeWidth="9" d="M130 104h59m-59 25h92m-92 25h127" />
              <path fill="#f64d82" d="M244 126c-53-32-8-54 0-30 8-24 53-2 0 30" />
            </g>
            <path fill="#ff97b8" d="M79 132l121 74 121-74v116q0 13-13 13H92q-13 0-13-13z" />
            <path fill="#ffbed2" d="M81 255l109-80q10-7 20 0l109 80q-4 6-14 6H96q-12 0-15-6" />
            <path d="M101 249l91-65q8-6 16 0l91 65" fill="none" stroke="white" strokeWidth="3" strokeDasharray="6 7" />
          </g>
        )}
        {scene === "album" && (
          <g transform="rotate(-9 200 160)">
            <g transform="rotate(24 200 160)">
              <rect x="94" y="65" width="246" height="190" rx="9" fill="white"/>
              <rect x="106" y="77" width="222" height="142" rx="6" fill="#ffc048"/>
            </g>
            <rect x="63" y="60" width="246" height="197" rx="9" fill="#f898ad" />
            <rect x="63" y="55" width="246" height="195" rx="9" fill="white" />
            <rect x="75" y="67" width="222" height="148" rx="6" fill="#9ee1ff"/>
            <circle cx="233" cy="114" r="26" fill="#ffeb92" />
            <path fill="#fff9ef" d="M100 117q0-12 13-13c1-25 33-26 40-8q16-2 18 21z"/>
            <path fill="#e481b4" d="M75 172q53-62 112 0t110-12v55H75z"/>
            <path fill="#ffabc4" d="M75 181q76 38 126-13t96 7v40H75z"/>
            <path fill="#ff568e" d="M75 193q40-28 124 1t98-13v34H75z"/>
            <path d="M222 228h44" stroke="#ffc7d7" strokeWidth="6" />
          </g>
        )}
        {scene === "journal" && (
          <g transform="rotate(-12 200 160)">
            <rect x="101" y="61" width="166" height="214" rx="15" fill="#ac3660"/>
            <rect x="108" y="65" width="152" height="204" rx="12" fill="white"/>
            <rect x="99" y="48" width="166" height="211" rx="15" fill="#ff89ad"/>
            <path stroke="#e0507d" strokeWidth="5" d="M121 52v202"/>
            <rect x="143" y="86" width="100" height="64" rx="8" fill="white"/>
            <path d="M159 109h67m-67 17h37" stroke="#ffc4cc" strokeWidth="6" />
            <g>
              <path d="M224 225l11-43 90-99q11-10 27 9l4 9-94 103z" fill="#ed9353"/>
              <path d="M235 182l90-99 12 8-90 101z" fill="#ffda59"/>
              <path d="M224 225l11-43 27 22z" fill="#ffe0bd"/>
              <path d="M224 225l4-19 11 9z" fill="#61314d"/>
              <path d="M311 99l17-19q13-11 28 7 9 9-1 20l-15 17z" fill="#ff73a1"/>
              <path d="M310 100l28 25" stroke="#bba3cb" strokeWidth="10" />
            </g>
          </g>
        )}
      </g>
      {[ [59,86,1], [340,60,.6], [128,275,.75], [342,233,.92] ].map(([x,y,size]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
          <path d="M0-22Q3-3 20 0Q3 3 0 22Q-3 3-20 0Q-3-3 0-22Z" fill="#ffda58" stroke="#a54970" strokeWidth="2.4" strokeLinejoin="round"/>
        </g>
      ))}
    </svg>
  );
}

export function PageOpeningHero({
  id,
  title,
  ariaLabel,
  description,
  illustration,
  children,
}: PageOpeningHeroProps) {
  return (
    <section id={id} data-nav-theme="dark" className="studio-page-intro studio-opening" aria-label={ariaLabel}>
      <Container className={illustration ? "illustrated-opening" : undefined}>
        <div>
          <h1 className="studio-page-title">{title}</h1>
          {description && <p className="studio-lead mt-6">{description}</p>}
          {children}
        </div>
        {typeof illustration === "string" ? <Illustration scene={illustration} /> : illustration}
      </Container>
      <GardenHills />
    </section>
  );
}
