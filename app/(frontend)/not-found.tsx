import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageOpeningHero } from "@/components/sections/PageOpeningHero";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <PageOpeningHero
      id="not-found"
      title={<>Page not <span className="hand">found</span></>}
      ariaLabel="Missing page"
      illustration="controller"
      description="This link may be out of date. Head back home or let us know what you were looking for."
    >
      <div className="studio-actions">
        <Button href="/">Back to home</Button>
        <Link href="/contact" className="studio-link">
          Contact us <ArrowUpRight aria-hidden size={18} />
        </Link>
      </div>
    </PageOpeningHero>
  );
}
