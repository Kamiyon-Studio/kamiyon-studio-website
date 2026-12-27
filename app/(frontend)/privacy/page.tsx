import { LegalNotice } from "@/components/layout/LegalNotice";
import { getLegalPage } from "@/lib/cms/legal-page";
import { buildSitePageMetadata } from "@/lib/site-settings/metadata";

export async function generateMetadata() {
  const { seo } = await getLegalPage("privacyPage");
  return buildSitePageMetadata({ ...seo, path: "/privacy" });
}

export default async function PrivacyPage() {
  return <LegalNotice page={await getLegalPage("privacyPage")} privacy />;
}
