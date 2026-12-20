import type { Metadata } from "next";
import { PageOpeningHero } from "@/components/sections/PageOpeningHero";
import { Button } from "@/components/ui/Button";
import { SameRouteLink } from "@/components/ui/SameRouteLink";
import { CONTACT_CTA } from "@/lib/config/navigation";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <PageOpeningHero
      id="not-found"
      title="Page not found"
      ariaLabel="Missing page"
      illustration="controller"
      description="The page you are looking for may have moved or does not exist yet. Let’s get you back on track."
    >
      <div className="studio-actions">
        <Button href="/">Back to home</Button>
        <SameRouteLink href={CONTACT_CTA.href} className="studio-link">
          {CONTACT_CTA.label}
        </SameRouteLink>
      </div>
    </PageOpeningHero>
  );
}
