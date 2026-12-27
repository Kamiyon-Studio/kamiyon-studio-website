import { describe, expect, it } from "vitest";

import { aboutDefaults, contactDefaults } from "@/lib/cms/people-pages";
import { aboutPage } from "./aboutPage";
import { contactPage } from "./contactPage";
import { teamMember } from "./teamMember";

const WHO_WE_ARE_FIELDS = [
  "mission",
  "vision",
  "motto",
  "values",
  "cultureSummary",
  "teamIntro",
] as const;

function fieldNames(): string[] {
  return (aboutPage.fields ?? []).map((field) => field.name);
}

function fieldByName(name: string) {
  return (aboutPage.fields ?? []).find((field) => field.name === name);
}

describe("About and Contact editing", () => {
  it("keeps Who we are fields including cultureSummary (not culture)", () => {
    const names = fieldNames();

    for (const name of WHO_WE_ARE_FIELDS) {
      expect(names).toContain(name);
    }
    expect(names).not.toContain("culture");
  });

  it("keeps story, timeline, title, and seo fields", () => {
    const names = fieldNames();

    expect(names).toContain("title");
    expect(names).toContain("storySections");
    expect(names).toContain("timelineHeading");
    expect(names).toContain("timelineSummary");
    expect(names).toContain("timelineEntries");
    expect(names).toContain("seo");
  });

  it("keeps the introduction editable and preserves unused fields outside the editor", () => {
    for (const name of WHO_WE_ARE_FIELDS) {
      const field = fieldByName(name);
      expect(field, `missing field ${name}`).toBeDefined();
      expect(Boolean(field?.hidden)).toBe(name !== "mission");
    }
  });

  it("exposes all seeded headings, labels, links and portraits", () => {
    expect(fieldNames()).toEqual(expect.arrayContaining([...Object.keys(aboutDefaults), "heroImage", "timelineLabels"]));
    expect(contactPage.fields.map((field) => field.name)).toEqual(expect.arrayContaining(Object.keys(contactDefaults)));
    expect(teamMember.fields.map((field) => field.name)).toEqual(expect.arrayContaining(["inkPortrait", "photo", "usePhoto", "role"]));
  });

  it("types cultureSummary as text and values as coreValue array", () => {
    const culture = fieldByName("cultureSummary");
    const values = fieldByName("values");

    expect(culture?.type).toBe("text");
    expect(values?.type).toBe("array");
    expect(values && "of" in values ? values.of : undefined).toEqual([{ type: "coreValue" }]);
  });
});
