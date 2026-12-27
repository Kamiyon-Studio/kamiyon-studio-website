import { LegalNotice } from "@/components/layout/LegalNotice";
import { getLegalPage } from "@/lib/cms/legal-page";
import { buildSitePageMetadata } from "@/lib/site-settings/metadata";

export async function generateMetadata() {
  const { seo } = await getLegalPage("termsPage");
  return buildSitePageMetadata({ ...seo, path: "/terms" });
}

export default async function TermsPage() {
  return <LegalNotice page={await getLegalPage("termsPage")} />;
}
