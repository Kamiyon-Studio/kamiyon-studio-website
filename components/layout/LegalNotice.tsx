import { Container } from "@/components/ui/Container";
import { PortableText } from "@/components/ui/PortableText";
import type { LegalPage } from "@/lib/cms/legal-defaults";

const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });
const newsletterNoticeDate = "2026-12-28";

export function LegalNotice({ page, privacy }: { page: LegalPage; privacy?: boolean }) {
  const updated = privacy && page.updated < newsletterNoticeDate ? newsletterNoticeDate : page.updated;
  return (
    <section className="pb-16 md:pb-24">
      <Container>
        <article className="studio-notice mx-auto max-w-2xl space-y-5 text-[var(--text-secondary)] [&_a]:text-sakura-ink [&_a]:underline-offset-4 [&_a]:wrap-anywhere">
          <header className="studio-page-intro">
            <h1 className="studio-page-title">
              {page.title}{page.accent && <> <span className="hand">{page.accent}</span></>}
            </h1>
            <p className={`mt-4 text-sm font-semibold${privacy ? " lg:mt-7" : ""}`}>
              Updated <time dateTime={updated}>{dateFormatter.format(new Date(updated))}</time>
            </p>
          </header>
          <PortableText blocks={page.body} variant="notice" />
          {privacy && (
            <>
              <h2 className="font-display text-2xl font-semibold">Newsletter signup</h2>
              <p>
                We use Kit to show our signup form. Kit records form visits and uses browser
                storage to remember when you last saw the popup. If you subscribe, we use Kit
                to store your email address and send you studio updates. You can unsubscribe
                using the link in any newsletter. Sending a project inquiry does not subscribe you.
              </p>
            </>
          )}
        </article>
      </Container>
    </section>
  );
}
