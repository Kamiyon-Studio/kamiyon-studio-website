import { describe, expect, it } from "vitest";
import { serviceCopy } from "../../../app/(frontend)/services/service-content";
import { servicesFallback } from "../../../lib/cms/fallbacks/services";
import { mapService } from "../../../lib/cms/mappers";
import { prepareServices } from "./services";

describe("prepareServices", () => {
  it("copies the visible service text, preserves the other records and can safely run again", () => {
    const seed = servicesFallback[0];
    const original = {
      ...seed, _id: "service-game-development", isPlaceholder: true,
      body: [{ _type: "block", children: [{ _type: "span", text: seed.summary }] }],
    };
    const old = { _id: "service-gamification", _type: "service", title: "Previous service" };
    const docs: Record<string, unknown>[] = [
      original, old,
      { _id: "client", _type: "portfolio", projectType: "client-work" },
    ];
    prepareServices(docs);
    expect(mapService(original)).toMatchObject({
      ...serviceCopy["game-development"], body: [], isPlaceholder: false,
      cardAction: { label: "View service", href: "/services/game-development" },
      capabilities: seed.capabilities,
    });
    expect(mapService(original)?.gallery).toHaveLength(6);
    expect(mapService(original)?.gallery?.[0].image?.url).toBe("/assets/service-samples/cloudpost.svg");
    expect(docs.find(doc => doc._id === "servicesPage")).toMatchObject({
      title: "Our services.", project: { _ref: "client" },
    });
    expect(old).toEqual({ _id: "service-gamification", _type: "service", title: "Previous service" });
    const prepared = structuredClone(docs);
    prepareServices(docs);
    expect(docs).toEqual(prepared);
  });

  it("respects edited copy, empty galleries and a deliberately cleared featured project", () => {
    const page = { _type: "servicesPage", _id: "servicesPage", title: "Studio services" };
    const edited = {
      ...servicesFallback[0], _id: "service-game-development", tagline: "An edited tagline.",
      showGallery: false, gallery: [],
    };
    const docs = [page, edited];
    prepareServices(docs);
    expect(edited.tagline).toBe("An edited tagline.");
    expect(edited.gallery).toEqual([]);
    expect(edited.showGallery).toBe(false);
    expect(page).not.toHaveProperty("project");
    expect(docs.filter(doc => doc._id === "servicesPage")).toEqual([page]);
  });
});
