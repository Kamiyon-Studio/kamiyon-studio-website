import Link from "next/link";
import { PageOpeningHero } from "./PageOpeningHero";
import type { ContactPage } from "@/lib/cms/types";

type ContactHeroProps = { contactPage: ContactPage; };

export function ContactHero({ contactPage }: ContactHeroProps) {
  const headline = contactPage.headline.trim();
  const accentStart = headline.lastIndexOf(" ") + 1;
  const quickLinks = [
    { label: "Send a message", href: "#form" },
    { label: "Ways to reach us", href: "#methods" },
    ...(contactPage.faq.length > 0 ? [{ label: "FAQ", href: "#faq" }] : []),
  ];

  return (
    <PageOpeningHero
      id="contact-hero"
      title={<>{headline.slice(0, accentStart)}<span className="hand">{headline.slice(accentStart)}</span></>}
      ariaLabel="Contact"
      description={contactPage.intro}
      illustration="postcard"
    >
      <nav aria-label="Quick links" className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
        {quickLinks.map((link) => (
          <Link key={link.href} href={link.href} className="studio-link">
            {link.label}
          </Link>
        ))}
      </nav>
    </PageOpeningHero>
  );
}
