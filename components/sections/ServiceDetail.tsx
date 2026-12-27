import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PortableText } from "@/components/ui/PortableText";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { externalTarget } from "@/lib/cms/editor-link";
import { serviceDefaults as defaults } from "@/lib/cms/service-defaults";
import type { Service } from "@/lib/cms/types";
import { ServiceGallery } from "./ServiceGallery";
import { ServiceHeading } from "./ServiceHeading";
import "./ServiceDetail.css";

export function ServiceDetail({ service }: { service: Service }) {
  const primary = service.primaryAction ?? defaults.primaryAction;
  const secondary = service.secondaryAction ?? defaults.secondaryAction;
  const capabilitiesHeading = service.capabilitiesHeading || defaults.capabilitiesHeading;
  const gallery = service.gallery ?? defaults.gallery;
  return (
    <section className="studio-service">
      <header className="studio-page-intro">
        <Container>
          {service.isPlaceholder && process.env.NODE_ENV !== "production" ? (
            <Badge variant="placeholder" className="mb-4">
              Placeholder service
            </Badge>
          ) : null}

          <div className="mx-auto flex w-fit flex-col items-center gap-3 sm:flex-row sm:gap-5">
            <div className="-rotate-6 text-2xl sm:text-4xl">
              <ServiceIcon slug={service.slug.current} image={service.sticker} />
            </div>
            <h1 className="studio-page-title">{service.title}</h1>
          </div>
          {service.tagline ? (
            <p className="studio-lead mt-4">
              {service.tagline}
            </p>
          ) : null}
          <div className="studio-actions">
            <Button href={primary.href}>{primary.label} <ArrowUpRight aria-hidden size={18} /></Button>
            <Link className="studio-link" href={secondary.href} {...externalTarget(secondary.href)}>{secondary.label}</Link>
          </div>
        </Container>
      </header>
      <div className="studio-shelf pt-10 pb-16 md:pt-12 md:pb-20">
        <Container className="space-y-10 text-center md:space-y-12">
          {service.summary && (
            <section>
              <h2><ServiceHeading text={service.workHeading || defaults.workHeading} /></h2>
              <p className="mx-auto mt-4 max-w-[65ch] text-pretty leading-relaxed text-[var(--text-secondary)] md:text-lg">
                {service.summary}
              </p>
              {service.showBody && service.body.length > 0 && (
                <div className="mx-auto mt-5 max-w-[65ch] text-left">
                  <PortableText blocks={service.body} />
                </div>
              )}
            </section>
          )}
          {service.capabilities.length > 0 && (
            <section>
              <h2>{capabilitiesHeading}</h2>
              <ul className="service-capabilities" aria-label={capabilitiesHeading} tabIndex={0}>
                {service.capabilities.map((capability) => (
                  <li key={capability}>{capability}</li>
                ))}
              </ul>
            </section>
          )}
          {service.showGallery !== false && gallery.length > 0 && (
            <section aria-labelledby="service-gallery-heading">
              <h2 id="service-gallery-heading"><ServiceHeading text={service.galleryHeading || defaults.galleryHeading} /></h2>
              <p className="mt-3 text-pretty text-[var(--text-secondary)]">
                {service.galleryIntro || defaults.galleryIntro}
              </p>
              <ServiceGallery samples={gallery} />
            </section>
          )}
        </Container>
      </div>
    </section>
  );
}
