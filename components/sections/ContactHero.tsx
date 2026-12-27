import { ArrowDown, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/Button";
import type { ContactPage } from "@/lib/cms/types";
import { editorLink } from "@/lib/cms/editor-link";
import { contactDefaults, legacyContactHeadline } from "@/lib/cms/people-pages";
import { ContactMethods } from "./ContactMethods";
import { PageOpeningHero } from "./PageOpeningHero";

type ContactHeroProps = { contactPage: ContactPage };

export function ContactHero({ contactPage }: ContactHeroProps) {
  const copy = { ...contactDefaults, ...contactPage };
  const legacy = contactPage.headline === legacyContactHeadline && !contactPage.formHref && !contactPage.headlineAccent;
  const headline = legacy ? "Ways to" : contactPage.headline;
  const accent = legacy ? contactDefaults.headlineAccent : contactPage.headlineAccent;
  const formHref = editorLink(copy.formHref);
  const note = contactPage.formNote ?? (contactPage.formHref === undefined ? contactDefaults.formNote : "");
  return (
    <PageOpeningHero
      id="methods"
      title={<>{headline}{accent && <> <span className="hand inline-block max-w-full wrap-anywhere">{accent}</span></>}</>}
      ariaLabel={[headline, accent].filter(Boolean).join(" ")}
      description={contactPage.intro}
      illustration="postcard"
    >
      <div className="studio-actions">
        {formHref && (
          <Button href={formHref}>
            {copy.formLabel} <ArrowUpRight aria-hidden size={18} />
          </Button>
        )}
        {contactPage.faq.length > 0 && (
          <Link href={editorLink(copy.faqHref, contactDefaults.faqHref)} className="studio-link">
            {copy.faqLabel} <ArrowDown aria-hidden size={16} />
          </Link>
        )}
      </div>
      <ContactMethods channels={contactPage.channels} ctaNote={contactPage.ctaNote} unavailableLabel={copy.unavailableLabel} />
      <p className="mt-4 flex flex-wrap items-center justify-center gap-x-1 text-sm text-[var(--text-secondary)] min-[801px]:justify-start xl:mt-2">
        {formHref && note}
        <Link href={editorLink(copy.privacyHref, contactDefaults.privacyHref)} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-sakura-ink">
          {copy.privacyLabel}
        </Link>
      </p>
    </PageOpeningHero>
  );
}
