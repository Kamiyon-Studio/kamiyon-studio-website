import { describe, expect, it } from "vitest";

import { mapSiteSettings } from "@/lib/cms/mappers";
import { HEADER_LINKS, PRIMARY_NAV_ITEMS } from "@/lib/config/navigation";
import { PUBLIC_EMAIL } from "@/lib/contact/channels";
import { buildShellNavProps } from "@/lib/site-settings/shell-props";
import { siteSettings } from "@/sanity/schemaTypes/documents/siteSettings";

import { prepareShell } from "./shell";

describe("staging site settings", () => {
  it("fills editable fields with the current header, menu and footer and preserves edits on repeat runs", () => {
    const docs: Record<string, unknown>[] = [];
    prepareShell(docs);
    const doc = docs[0];
    expect(doc._id).toBe("siteSettings");
    const fields = siteSettings.fields.map((field) => field.name);
    for (const key of Object.keys(doc).filter((key) => !key.startsWith("_"))) expect(fields).toContain(key);
    expect(doc.headerLinks).toMatchObject(HEADER_LINKS);
    expect(doc.menuLinks).toMatchObject(PRIMARY_NAV_ITEMS);
    expect(doc.footerLinks).toMatchObject(PRIMARY_NAV_ITEMS);
    expect(doc.footerLinks).not.toBe(doc.menuLinks);
    const settings = mapSiteSettings(doc)!;
    const props = buildShellNavProps(settings);
    expect(props.headerLogo).toBe("/logo.svg");
    expect(props.footerLogo).toBe("/logo.svg");
    expect(props.headerCta).toEqual({ label: "Start a project", href: "/contact" });
    expect(props.footerLegalLinks[1]).toEqual({ label: "Website terms", href: "/terms" });
    doc.headerCta = { label: "Talk", href: "/contact#form" };
    prepareShell(docs);
    expect(docs.map((item) => item._id)).toEqual(["siteSettings", "privacyPage", "termsPage"]);
    expect(docs[1]).toMatchObject({ _type: "privacyPage", updated: "2026-12-21" });
    expect(docs[2]).toMatchObject({ _type: "termsPage", updated: "2026-12-14" });
    expect(doc.headerCta).toEqual({ label: "Talk", href: "/contact#form" });
  });

  it("keeps published copy and the previous contact action without exposing the legacy email", () => {
    const doc = {
      _id: "siteSettings",
      siteName: "Studio",
      footerText: "Original motto",
      publicEmail: "kamiyonstudio@gmail.com",
      socialLinks: [{ platform: "email", url: "mailto:kamiyonstudio@gmail.com" }],
      globalCtas: [{ label: "Ask us", href: "/contact" }],
    };
    prepareShell([doc]);
    expect(doc.footerText).toBe("Original motto");
    expect(doc.publicEmail).toBe(PUBLIC_EMAIL);
    expect(doc.socialLinks[0].url).toBe(`mailto:${PUBLIC_EMAIL}`);
    expect(doc).toMatchObject({ menuCta: doc.globalCtas[0], footerCta: doc.globalCtas[0] });
  });
});
