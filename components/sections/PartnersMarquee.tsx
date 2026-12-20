import { LogoMarquee } from "@/components/ui/logo-marquee";
import { Container } from "@/components/ui/Container";
import {
  PARTNER_PLACEHOLDERS,
  type PartnerPlaceholder,
} from "@/lib/home/partner-placeholders";
import { cn } from "@/lib/utils";

type PartnersMarqueeEyebrow = "Trusted by" | "Clients" | "Studio partners";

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
    src: partner.logoUrl,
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
          : "bg-[var(--bg-secondary)] py-16 md:py-24",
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
      <div data-testid="partners-marquee-track">
        <LogoMarquee logos={logos} speed={30} logoImageClassName={PARTNER_LOGO_IMAGE_CLASS} />
      </div>
    </section>
  );
}
