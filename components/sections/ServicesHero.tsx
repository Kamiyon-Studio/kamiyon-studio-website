import { ArrowDown, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PageOpeningHero } from "@/components/sections/PageOpeningHero";
import { Button } from "@/components/ui/Button";
import { externalTarget } from "@/lib/cms/editor-link";
import { getCmsImageUrl } from "@/lib/cms/image";
import { servicesPageDefaults } from "@/lib/cms/service-defaults";
import type { ServicesPageContent } from "@/lib/cms/services-page";
import { ServiceHeading } from "./ServiceHeading";

export function ServicesHero({ page = servicesPageDefaults }: { page?: ServicesPageContent }) {
  const image = getCmsImageUrl(page.illustration);
  return (
    <PageOpeningHero
      id="services-hero"
      title={<ServiceHeading text={page.title} />}
      illustration={image ? (
        <Image src={image} alt={page.illustration?.alt || ""} width={400} height={320}
          className="studio-illustration aspect-[5/4] object-contain" />
      ) : "controller"}
      ariaLabel="Services"
      description={page.intro}
    >
      <div className="studio-actions">
        <Button href={page.primaryAction.href}>{page.primaryAction.label} <ArrowUpRight size={18} aria-hidden /></Button>
        <Link className="studio-link" href={page.secondaryAction.href} {...externalTarget(page.secondaryAction.href)}>
          {page.secondaryAction.label} <ArrowDown size={18} aria-hidden />
        </Link>
      </div>
    </PageOpeningHero>
  );
}
