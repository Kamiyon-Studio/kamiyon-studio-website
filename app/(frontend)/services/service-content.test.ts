import { describe, expect, it } from "vitest";

import { servicesFallback } from "@/lib/cms/fallbacks/services";
import type { Service } from "@/lib/cms/types";
import { getServicePresentation } from "./service-content";

function legacyRecord(seed: Service): Service {
  return {
    ...seed,
    isPlaceholder: true,
    body: [
      {
        _type: "block",
        style: "normal",
        children: [{ _type: "span", text: seed.summary }],
      },
    ],
  };
}

describe("service presentation", () => {
  it.each(servicesFallback)("shows approved copy for the legacy $title record", (seed) => {
    const service = getServicePresentation(legacyRecord(seed));
    expect(service.isPlaceholder).toBe(false);
    expect(service.summary).not.toBe(seed.summary);
    expect(service.body).toHaveLength(0);
    expect(service.capabilities).toEqual(seed.capabilities);
  });

  it("keeps authored copy, real demo records and search settings", () => {
    const record = legacyRecord(servicesFallback[0]);
    const edited = { ...record, tagline: "An editor wrote this." };
    const demo = { ...record, body: [] };
    const seo = { ...record.seo, description: "Custom metadata", noIndex: true };
    expect(getServicePresentation(edited)).toEqual(edited);
    expect(getServicePresentation(demo)).toEqual(demo);
    expect(getServicePresentation({ ...record, seo }).seo).toEqual(seo);
  });
});
