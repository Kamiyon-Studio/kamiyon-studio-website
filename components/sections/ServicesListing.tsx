import { Container } from "@/components/ui/Container";
import { ServiceCard } from "@/components/ui/ServiceCard";
import type { Service } from "@/lib/cms/types";
import { servicesPageDefaults } from "@/lib/cms/service-defaults";

type ServicesListingProps = {
  services: Service[];
  emptyMessage?: string;
};

export function ServicesListing({ services, emptyMessage = servicesPageDefaults.emptyMessage }: ServicesListingProps) {
  const ordered = [...services].sort((a, b) => a.order - b.order);

  return (
    <section
      className="studio-shelf py-4 md:py-6"
      aria-label="Service offerings"
    >
      <Container>
        {ordered.length ? ordered.map((service) => (
          <ServiceCard key={service.slug.current} service={service} />
        )) : (
          <p className="py-10 text-[var(--text-secondary)]">
            {emptyMessage}
          </p>
        )}
      </Container>
    </section>
  );
}
