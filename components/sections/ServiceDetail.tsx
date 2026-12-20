import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PortableText } from "@/components/ui/PortableText";
import { getCmsImageUrl } from "@/lib/cms/image";
import type { Portfolio, Service } from "@/lib/cms/types";
import { ServiceSidebar } from "./ServiceSidebar";

type ServiceDetailProps = {
  service: Service;
  project?: Pick<Portfolio, "title" | "slug" | "positioning" | "coverImage">;
};

export function ServiceDetail({ service, project }: ServiceDetailProps) {
  const body = service.body.filter((block) =>
    block.children.map((child) => child.text).join("") !== service.summary,
  );
  const cover = getCmsImageUrl(project?.coverImage);
  const description = project
    ? project.positioning
    : "Tell us who you’re designing for, what you’ve already tried and where you need support. Share any existing artwork, builds or project references you’d like us to consider.";

  return (
    <section className="studio-service pb-16 md:pb-24">
      <Container>
        <header className="studio-page-intro">
          {service.isPlaceholder && process.env.NODE_ENV !== "production" ? (
            <Badge variant="placeholder" className="mt-4">
              Placeholder service
            </Badge>
          ) : null}

          <h1 className="studio-page-title">{service.title}</h1>
          {service.tagline ? (
            <p className="mt-5 max-w-[55ch] text-lg font-medium text-sakura-ink md:text-2xl">
              {service.tagline}
            </p>
          ) : null}
          <p className="studio-lead mt-4">{service.summary}</p>
          <div className="studio-actions">
            <Button href="/contact">Start a project <ArrowUpRight aria-hidden size={18} /></Button>
            <Link className="studio-link" href="/services">All services</Link>
          </div>
        </header>
        <div className="mt-12 grid items-start gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <div className="space-y-8 leading-relaxed">
            {body.length > 0 && <PortableText blocks={body} />}
            <section>
              {project && cover && (
                <div className="studio-photo relative mb-10 aspect-video overflow-hidden rounded-2xl">
                  <Image
                    src={cover}
                    alt={project.coverImage?.alt || project.title}
                    fill
                    sizes="(min-width: 1024px) 55vw, 95vw"
                    className="object-cover"
                  />
                </div>
              )}
              <h2 className="text-3xl font-semibold md:text-4xl">
                {project ? project.title : "What to include in your brief"}
              </h2>
              {description && (
                <p className="mt-4 max-w-[56ch] text-[var(--text-secondary)] md:text-lg">
                  {description}
                </p>
              )}
              <Link
                href={project ? `/portfolio/${project.slug.current}` : "/portfolio"}
                className="studio-link mt-4"
              >
                {project ? `Read the ${project.title} case study` : "Browse the portfolio"}
                <ArrowUpRight aria-hidden size={18} />
              </Link>
            </section>
          </div>
          <ServiceSidebar service={service} />
        </div>
      </Container>
    </section>
  );
}
