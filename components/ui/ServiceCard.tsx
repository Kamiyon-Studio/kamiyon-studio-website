import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import type { Service } from "@/lib/cms/types";
import { cn } from "@/lib/utils";
import "./ServiceCard.css";

type ServiceCardProps = {
  service: Service;
  className?: string;
};

export function ServiceCard({ service, className }: ServiceCardProps) {
  const description = service.tagline || service.summary;
  return (
    <Link
      href={`/services/${service.slug.current}`}
      className={cn("service-banner", className)}
    >
      <div>
        {service.isPlaceholder && process.env.NODE_ENV !== "production" ? (
          <Badge variant="placeholder" className="mb-3">Placeholder</Badge>
        ) : null}
        <h2 className="service-banner__title">
          <ServiceIcon slug={service.slug.current} />
          {service.title}
        </h2>
      </div>
      <div className="service-banner__copy">
        {description ? <p className="service-banner__description">{description}</p> : null}
        {service.capabilities.length > 0 ? (
          <ul className="service-banner__capabilities" aria-label="Capabilities">
            {service.capabilities.slice(0, 3).map((capability) => <li key={capability}>{capability}</li>)}
          </ul>
        ) : null}
      </div>
      <span className="service-banner__cta">
        View service <ArrowUpRight size={20} aria-hidden />
      </span>
    </Link>
  );
}
