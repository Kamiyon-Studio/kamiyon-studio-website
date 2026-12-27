import { Container } from "@/components/ui/Container";
import { PortableText } from "@/components/ui/PortableText";
import type { LegalPage } from "@/lib/cms/legal-defaults";

const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

export function LegalNotice({ page, privacy }: { page: LegalPage; privacy?: boolean }) {
  return (
    <section className="pb-16 md:pb-24">
      <Container>
        <article className="studio-notice mx-auto max-w-2xl space-y-5 text-[var(--text-secondary)] [&_a]:text-sakura-ink [&_a]:underline-offset-4 [&_a]:wrap-anywhere">
          <header className="studio-page-intro">
            <h1 className="studio-page-title">
              {page.title}{page.accent && <> <span className="hand">{page.accent}</span></>}
            </h1>
            <p className={`mt-4 text-sm font-semibold${privacy ? " lg:mt-7" : ""}`}>
              Updated <time dateTime={page.updated}>{dateFormatter.format(new Date(page.updated))}</time>
            </p>
          </header>
          <PortableText blocks={page.body} variant="notice" />
        </article>
      </Container>
    </section>
  );
}
