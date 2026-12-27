import { LogoMarquee } from "@/components/ui/logo-marquee";
import { Container } from "@/components/ui/Container";
import {
  PARTNER_PLACEHOLDERS,
  type PartnerPlaceholder,
} from "@/lib/home/partner-placeholders";
import { cn } from "@/lib/utils";

type PartnersMarqueeEyebrow = string;

type PartnersMarqueeProps = {
  eyebrow?: PartnersMarqueeEyebrow;
  partners?: PartnerPlaceholder[];
  /** Heading surface tone (logos use grayscale → color on hover). Default `onLight`. */
  tone?: "onLight" | "onDark";
  /** Standalone section vs compact hero band. Default `section`. */
  layout?: "section" | "band";
};

/** Standard marquee logo height (~32–36px). */
const PARTNER_LOGO_IMAGE_CLASS =
  "h-8 w-auto max-w-[6rem] md:h-9 md:max-w-[7rem]";

// Match only the two current light-on-dark uploads. A new CMS upload takes precedence.
function logoOnIvory(src: PartnerPlaceholder["logoUrl"]) {
  if (src?.endsWith("/d5782ac9-8a35-4c47-a74c-46a4079dc6fa-devcon-laguna-white.png")) {
    return "/assets/partners/devcon-laguna-black.png";
  }
  if (src?.endsWith("/55df50c8-0bdc-4786-af50-1789c1195584-avax-t1-logo.png")) {
    return "/assets/partners/avalanche-team1-ph-red.png";
  }
  return src;
}

export function PartnersMarquee({
  eyebrow,
  partners = PARTNER_PLACEHOLDERS,
  layout = "section",
}: PartnersMarqueeProps) {
  const isBand = layout === "band";
  const Heading = isBand ? "h3" : "h2";
  const showEyebrow = Boolean(eyebrow);
  const sectionLabel = eyebrow ?? "Partner logos";
  const logos = partners.map((partner) => ({
    id: partner.id,
    src: isBand ? partner.logoUrl : logoOnIvory(partner.logoUrl),
    alt: partner.logoAlt?.trim() || partner.label,
    label: partner.label,
  }));

  return (
    <section
      id="home-partners"
      data-nav-theme="dark"
      className={cn(
        "scroll-mt-4",
        isBand
          ? "bg-transparent py-4 md:py-6"
          : "bg-[var(--bg-secondary)] py-[clamp(2rem,4vw,4rem)]",
      )}
      aria-label={sectionLabel}
      tabIndex={logos.length >= 4 ? 0 : undefined}
    >
      {showEyebrow && (
        <Container>
          <Heading
            id="partners-marquee-eyebrow"
            className="text-center text-sm font-semibold uppercase tracking-wide text-sakura-ink"
          >
            {eyebrow === "Studio partners" ? (
              <>Studio <span className="hand">partners.</span></>
            ) : eyebrow}
          </Heading>
        </Container>
      )}
      <div data-testid="partners-marquee-track" className={showEyebrow ? "mt-4 md:mt-6" : undefined}>
        <LogoMarquee logos={logos} speed={30} logoImageClassName={PARTNER_LOGO_IMAGE_CLASS} />
      </div>
    </section>
  );
}
