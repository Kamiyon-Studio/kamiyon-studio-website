import { ArrowDown, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { PageOpeningHero } from "@/components/sections/PageOpeningHero";
import { Button } from "@/components/ui/Button";

export function ServicesHero() {
  return (
    <PageOpeningHero
      id="services-hero"
      title={<>Our <span className="hand">services.</span></>}
      illustration="controller"
      ariaLabel="Services"
      description="Bring us a game idea, a classroom challenge or a brand in need of a new look. Our developers and designers can join your team for a prototype or take a project through launch."
    >
      <div className="studio-actions">
        <Button href="/contact">Start a project <ArrowUpRight size={18} aria-hidden /></Button>
        <Link className="studio-link" href="#process">
          How we work <ArrowDown size={18} aria-hidden />
        </Link>
      </div>
    </PageOpeningHero>
  );
}
