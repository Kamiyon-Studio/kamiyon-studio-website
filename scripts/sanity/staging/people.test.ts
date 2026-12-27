import { describe, expect, it } from "vitest";
import { mapAboutPage, mapContactPage, mapTeamMember } from "../../../lib/cms/mappers";
import { PUBLIC_EMAIL, INTERIM_CONTACT_FORM_URL } from "../../../lib/contact/channels";
import { preparePeoplePages } from "./people";

describe("preparePeoplePages", () => {
  it("preserves the live presentation in the staging copy and respects later edits", () => {
    const about = {
      _id: "aboutPage", _type: "aboutPage", title: "About", mission: "Hello",
      timelineEntries: [{ image: { url: "/assets/story.webp" } }],
    };
    const contact = {
      _id: "contactPage", _type: "contactPage", headline: "Let’s build something meaningful.",
      channels: [{ type: "email", value: "kamiyonstudio@gmail.com" }],
    };
    const person = {
      _id: "0bb2c854-592f-45ed-98c9-973d406252ec", _type: "teamMember",
      name: "Artist", role: "Co-founder & Producer", photo: { url: "/assets/photo.webp" },
    };
    const duplicate = { _type: "aboutPage", _id: "other" };
    const docs = [about, contact, person, duplicate];
    preparePeoplePages(docs);
    expect(mapAboutPage(about)).toMatchObject({
      titleAccent: "us.", storyHeading: "OUR STORY", heroImage: { url: "/assets/characters/kami-sketch.webp" },
      timelineLabels: { rosterHeading: "Roster" },
    });
    expect(about.timelineEntries[0]).toMatchObject({ images: [{ url: "/assets/story.webp", _key: "original" }] });
    expect(mapContactPage(contact)).toMatchObject({
      headline: "Ways to", headlineAccent: "reach us", formHref: INTERIM_CONTACT_FORM_URL,
      channels: [{ value: PUBLIC_EMAIL }],
    });
    expect(mapTeamMember(person)).toMatchObject({
      role: "Production and 3D art", inkPortrait: { url: "/assets/team/luis.webp" }, photo: person.photo,
    });
    expect(duplicate).toEqual({ _type: "aboutPage", _id: "other" });

    person.role = "Artist";
    contact.channels[0]!.value = "kamiyonstudio@gmail.com";
    const snapshot = structuredClone(docs);
    preparePeoplePages(docs);
    expect(docs).toEqual(snapshot);
    expect(mapContactPage(contact)?.channels[0]?.value).toBe("kamiyonstudio@gmail.com");
  });
});
