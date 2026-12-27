import { PUBLIC_EMAIL } from "@/lib/contact/channels";
import { INQUIRY_RETENTION_MONTHS } from "@/lib/contact/retention";
import type { BlogBodyBlock, PortableTextBlock, SeoMetadata } from "./types";

export type LegalPageType = "privacyPage" | "termsPage";

export type LegalPage = {
  title: string;
  accent: string;
  updated: string;
  body: BlogBodyBlock[];
  seo: SeoMetadata;
};

const email = { label: PUBLIC_EMAIL, href: `mailto:${PUBLIC_EMAIL}` };

function paragraph(...parts: (string | typeof email)[]): PortableTextBlock {
  const markDefs: NonNullable<PortableTextBlock["markDefs"]> = [];
  const children = parts.map((part, index) => {
    const span = { _type: "span" as const, _key: `span${index}` };
    if (typeof part === "string") return { ...span, text: part, marks: [] };
    const key = `link${index}`;
    markDefs.push({ _key: key, _type: "link", href: part.href });
    return { ...span, text: part.label, marks: [key] };
  });
  return { _type: "block", style: "normal", children, markDefs };
}

function heading(text: string) {
  return { ...paragraph(text), style: "h2" };
}

function body(...blocks: PortableTextBlock[]) {
  return blocks.map((block, index) => ({ ...block, _key: `block${index}` }));
}

/** The original published notices are also the starting content for staging. */
export const legalDefaults: Record<LegalPageType, LegalPage> = {
  privacyPage: {
    title: "Website",
    accent: "privacy notice",
    updated: "2026-12-21",
    seo: {
      title: "Website privacy notice",
      description: "How Kamiyon Studio handles website visits and project inquiries, how long records are kept, and how to exercise your privacy rights.",
    },
    body: body(
      paragraph(
        "Kamiyon Studio, based in Biñan City, Laguna, Philippines, is responsible for the personal information collected through this website. Email ",
        email,
        " for privacy questions or requests.",
      ),
      heading("When you visit"),
      paragraph(
        "Cloudflare hosts the site and delivers media. Your IP address, browser information, requested pages and request times may be processed to serve the site, limit abuse and investigate errors. When enabled, Cloudflare Web Analytics measures page visits and performance. These activities support our legitimate interest in running a reliable, secure site.",
      ),
      heading("When you contact us"),
      paragraph(
        "We ask for your name, email address and message so we can respond and take steps you request before a possible project agreement. For general inquiries, we rely on our legitimate interest in answering your request. Please keep sensitive information and confidential client files out of the form.",
      ),
      paragraph(
        "The Send a message button opens Google Forms. We use Google for form responses and email. Staff handling the inquiry can read your message. Our separate contact API uses Resend for delivery and confirmations. Delivery logs can include message and request identifiers. Our providers may process information outside the Philippines. External social platforms and stores have their own privacy notices.",
      ),
      heading("How long we keep inquiries"),
      paragraph(
        `We keep ordinary inquiries for up to ${INQUIRY_RETENTION_MONTHS} months after the last exchange. This covers correspondence and form responses. If an inquiry becomes a project, we keep the records needed to perform the agreement. We may retain relevant records longer to meet legal obligations or handle a dispute. Hosting and email providers manage technical logs under their own retention policies.`,
      ),
      heading("Your choices and rights"),
      paragraph(
        "You can browse without sending an inquiry. We do not use contact messages for automated decisions or add you to a mailing list. Depending on the circumstances, you can ask to access, correct, transfer, block or erase your information, object to processing, or withdraw consent where applicable. Email us with enough detail to find your request. We may need to verify your identity.",
      ),
      paragraph(
        "You may also seek compensation where the law allows and raise a complaint with the ",
        { label: "National Privacy Commission", href: "https://privacy.gov.ph/data-subject-rights/" },
        ".",
      ),
    ),
  },
  termsPage: {
    title: "Website",
    accent: "terms",
    updated: "2026-12-14",
    seo: {
      title: "Website terms",
      description: "Guidelines for using Kamiyon Studio’s website, sharing portfolio work, and making a project inquiry.",
    },
    body: body(
      paragraph("These terms cover the Kamiyon Studio website. Individual games, downloads and client projects may have separate terms."),
      heading("Sharing our work"),
      paragraph(
        "You can share links to our pages. Games, artwork, names, logos and code belong to their respective owners, including our clients and collaborators. Please ask the rights holder before reusing assets unless a license or applicable law already allows your use.",
      ),
      heading("Project inquiries"),
      paragraph(
        "A message starts a conversation. We agree on availability, scope, fees, rights and deadlines separately in writing. Only send material you have permission to share. Our ",
        { label: "privacy notice", href: "/privacy" },
        " explains how we handle inquiries.",
      ),
      heading("Using this site"),
      paragraph(
        "Please do not disrupt the site, send spam or impersonate anyone. Project status and availability may change. Third-party stores, forms and social networks set their own terms when you follow a link.",
      ),
      heading("Questions or corrections"),
      paragraph("For permissions, accessibility help or a correction, email ", email, " with the relevant page address."),
    ),
  },
};
