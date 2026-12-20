import { Container } from "@/components/ui/Container";
import { ServiceCard } from "@/components/ui/ServiceCard";
import type { Service } from "@/lib/cms/types";

type ServicesListingProps = {
  services: Service[];
};

export function ServicesListing({ services }: ServicesListingProps) {
  const ordered = [...services].sort((a, b) => a.order - b.order);

  return (
    <section
      className="studio-shelf pb-16 md:pb-24"
      aria-label="Service offerings"
    >
      <Container>
        {ordered.length ? ordered.map((service) => (
          <ServiceCard key={service.slug.current} service={service} />
        )) : (
          <p className="mt-10 text-[var(--text-secondary)]">
            The service list is unavailable right now. Send us a brief and we’ll help you find the right fit.
          </p>
        )}
      </Container>
    </section>
  );
}
