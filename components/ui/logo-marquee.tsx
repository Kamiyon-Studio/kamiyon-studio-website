import Image from "next/image";
import type { CSSProperties } from "react";

import { isAllowedNextImageSrc } from "@/lib/cms/image";
import { cn } from "@/lib/utils";

export type LogoMarqueeItem = {
  id: string;
  src?: string | null;
  alt: string;
  /** Fallback text when src is missing or disallowed. */
  label: string;
};

export type LogoMarqueeProps = {
  logos: LogoMarqueeItem[];
  /** Loop duration in seconds. Default 40. */
  speed?: number;
  className?: string;
  /** Tailwind height/width classes for the logo image. */
  logoImageClassName?: string;
};

function LogoCell({
  logo,
  logoImageClassName,
}: {
  logo: LogoMarqueeItem;
  logoImageClassName?: string;
}) {
  const rawSrc = logo.src?.trim() || "";
  const logoUrl = rawSrc && isAllowedNextImageSrc(rawSrc) ? rawSrc : null;

  return (
    <li className="group/logo py-2">
      {logoUrl ? (
        <Image
          src={logoUrl}
          alt={logo.alt}
          width={170}
          height={80}
          className={cn(
            "w-auto max-w-[6rem] object-contain opacity-70 grayscale transition-[filter,opacity] duration-300",
            "group-hover/logo:opacity-100 group-hover/logo:grayscale-0",
            logoImageClassName ?? "h-8 md:h-9",
          )}
        />
      ) : (
        <span className="text-xs font-medium tracking-wide text-[var(--text-muted)] uppercase opacity-70 transition-opacity duration-300 group-hover/logo:opacity-100 md:text-sm">
          {logo.label}
        </span>
      )}
    </li>
  );
}

export function LogoMarquee({
  logos,
  speed = 40,
  className,
  logoImageClassName,
}: LogoMarqueeProps) {
  if (logos.length === 0) {
    return null;
  }

  const canLoop = logos.length >= 4;
  const cells = logos.map((logo) => (
    <LogoCell key={logo.id} logo={logo} logoImageClassName={logoImageClassName} />
  ));

  return (
    <div
      data-testid="logo-marquee"
      className={cn("logo-marquee", canLoop && "logo-marquee--loop", className)}
      style={{ "--duration": `${speed}s` } as CSSProperties}
    >
      <ul>{cells}</ul>
      {canLoop && <ul aria-hidden="true">{cells}</ul>}
    </div>
  );
}
