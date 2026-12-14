"use client";

import Image from "next/image";
import { useState } from "react";

type Frame = { src: string; alt: string; label: string };

export function GameplayPreview({ frames }: { frames: Frame[] }) {
  const [selected, setSelected] = useState(0);
  const frame = frames[selected] ?? frames[0];
  if (!frame) return null;

  return (
    <>
      {frames.length > 1 && (
        <div className="studio-tabs" role="group" aria-label="Gameplay preview">
          {frames.map((item, index) => (
            <button key={item.src} type="button" aria-pressed={item === frame}
              onClick={() => setSelected(index)}>
              {item.label}
            </button>
          ))}
        </div>
      )}
      <div className="studio-frame" aria-live="polite">
        <Image key={frame.src} src={frame.src} alt={frame.alt} fill
          preload={selected === 0} sizes="(min-width: 921px) 46vw, 90vw" />
      </div>
    </>
  );
}
