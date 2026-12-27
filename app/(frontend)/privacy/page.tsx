import { buildPageMetadata } from "@/lib/seo/metadata";
import { Container } from "@/components/ui/Container";
import { PUBLIC_EMAIL } from "@/lib/contact/channels";
import { INQUIRY_RETENTION_MONTHS } from "@/lib/contact/retention";

export const metadata = buildPageMetadata({
  title: "Website privacy notice",
  description: "How Kamiyon Studio handles website visits and project inquiries, how long records are kept, and how to exercise your privacy rights.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <section className="pb-16 md:pb-24">
      <Container>
        <article className="studio-notice mx-auto max-w-2xl space-y-5 text-[var(--text-secondary)] [&_a]:text-sakura-ink [&_a]:underline-offset-4">
          <header className="studio-page-intro">
            <h1 className="studio-page-title">Website <span className="hand">privacy notice</span></h1>
            <p className="mt-4 text-sm font-semibold lg:mt-7">Updated <time dateTime="2026-12-21">21 December 2026</time></p>
          </header>
          <p>
            Kamiyon Studio, based in Biñan City, Laguna, Philippines, is responsible
            for the personal information collected through this website.
            Email <a className="underline wrap-anywhere" href={`mailto:${PUBLIC_EMAIL}`}>{PUBLIC_EMAIL}</a> for privacy questions or requests.
          </p>
          <h2 className="font-display text-2xl font-semibold">When you visit</h2>
          <p>
            Cloudflare hosts the site and delivers media. Your IP address, browser
            information, requested pages and request times may be processed to serve
            the site, limit abuse and investigate errors. When enabled, Cloudflare
            Web Analytics measures page visits and performance. These activities
            support our legitimate interest in running a reliable, secure site.
          </p>
          <h2 className="font-display text-2xl font-semibold">When you contact us</h2>
          <p>
            We ask for your name, email address and message so we can respond and
            take steps you request before a possible project agreement. For general
            inquiries, we rely on our legitimate interest in answering your request.
            Please keep sensitive information and confidential client files out of the form.
          </p>
          <p>
            The Send a message button opens Google Forms. We use Google for form
            responses and email. Staff handling the inquiry can read your message.
            Our separate contact API uses Resend for delivery and confirmations.
            Delivery logs can include message
            and request identifiers. Our providers may process information outside
            the Philippines. External social platforms and stores have their own privacy notices.
          </p>
          <h2 className="font-display text-2xl font-semibold">How long we keep inquiries</h2>
          <p>
            We keep ordinary inquiries for up to {INQUIRY_RETENTION_MONTHS} months after
            the last exchange. This covers correspondence and form responses. If an inquiry
            becomes a project, we keep the records needed to perform the agreement.
            We may retain relevant records longer to meet legal obligations or handle a dispute.
            Hosting and email providers manage technical logs under their own retention policies.
          </p>
          <h2 className="font-display text-2xl font-semibold">Your choices and rights</h2>
          <p>
            You can browse without sending an inquiry. We do not use contact messages
            for automated decisions or add you to a mailing list. Depending on the
            circumstances, you can ask to access, correct, transfer, block or erase your
            information, object to processing, or withdraw consent where applicable.
            Email us with enough detail to find your request. We may need to verify your identity.
          </p>
          <p>
            You may also seek compensation where the law allows and raise a complaint
            with the <a className="underline" href="https://privacy.gov.ph/data-subject-rights/" target="_blank" rel="noopener noreferrer">National Privacy Commission</a>.
          </p>
        </article>
      </Container>
    </section>
  );
}
