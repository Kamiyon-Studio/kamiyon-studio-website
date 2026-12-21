import { ArrowDown, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/Button";
import type { ContactPage } from "@/lib/cms/types";
import { INTERIM_CONTACT_FORM_URL } from "@/lib/contact/channels";
import { ContactMethods } from "./ContactMethods";
import { PageOpeningHero } from "./PageOpeningHero";

type ContactHeroProps = { contactPage: ContactPage };

export function ContactHero({ contactPage }: ContactHeroProps) {
  return (
    <PageOpeningHero
      id="methods"
      title={<>Ways to <span className="hand whitespace-nowrap">reach us</span></>}
      ariaLabel="Ways to reach us"
      description={contactPage.intro}
      illustration="postcard"
    >
      <div className="studio-actions">
        <Button href={INTERIM_CONTACT_FORM_URL}>
          Send a message <ArrowUpRight aria-hidden size={18} />
        </Button>
        {contactPage.faq.length > 0 && (
          <Link href="#faq" className="studio-link">
            FAQ <ArrowDown aria-hidden size={16} />
          </Link>
        )}
      </div>
      <ContactMethods channels={contactPage.channels} ctaNote={contactPage.ctaNote} />
      <p className="mt-4 flex flex-wrap items-center justify-center gap-x-1 text-sm text-[var(--text-secondary)] min-[801px]:justify-start xl:mt-2">
        The Google Form opens in a new tab.
        <Link href="/privacy" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-sakura-ink">
          How your contact information is handled
        </Link>
      </p>
    </PageOpeningHero>
  );
}
