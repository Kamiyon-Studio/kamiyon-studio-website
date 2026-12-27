import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { PUBLIC_EMAIL } from "@/lib/contact/channels";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Website terms",
  description: "Guidelines for using Kamiyon Studio’s website, sharing portfolio work, and making a project inquiry.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <section className="pb-16 md:pb-24">
      <Container>
        <article className="studio-notice mx-auto max-w-2xl space-y-5 text-[var(--text-secondary)] [&_a]:text-sakura-ink [&_a]:underline-offset-4">
          <header className="studio-page-intro">
            <h1 className="studio-page-title">Website <span className="hand">terms</span></h1>
            <p className="mt-4 text-sm font-semibold">Updated <time dateTime="2026-12-14">14 December 2026</time></p>
          </header>
          <p>These terms cover the Kamiyon Studio website. Individual games, downloads and client projects may have separate terms.</p>
          <h2 className="font-display text-2xl font-semibold">Sharing our work</h2>
          <p>
            You can share links to our pages. Games, artwork, names, logos and code
            belong to their respective owners, including our clients and collaborators.
            Please ask the rights holder before reusing assets unless a license or
            applicable law already allows your use.
          </p>
          <h2 className="font-display text-2xl font-semibold">Project inquiries</h2>
          <p>
            A message starts a conversation. We agree on availability, scope, fees,
            rights and deadlines separately in writing. Only send material you have
            permission to share. Our <Link className="underline" href="/privacy">privacy notice</Link> explains how we handle inquiries.
          </p>
          <h2 className="font-display text-2xl font-semibold">Using this site</h2>
          <p>
            Please do not disrupt the site, send spam or impersonate anyone.
            Project status and availability may change. Third-party stores, forms
            and social networks set their own terms when you follow a link.
          </p>
          <h2 className="font-display text-2xl font-semibold">Questions or corrections</h2>
          <p>For permissions, accessibility help or a correction, email <a className="underline wrap-anywhere" href={`mailto:${PUBLIC_EMAIL}`}>{PUBLIC_EMAIL}</a> with the relevant page address.</p>
        </article>
      </Container>
    </section>
  );
}
