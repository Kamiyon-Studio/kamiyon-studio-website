import {
  aboutDefaults,
  aboutIllustration,
  contactDefaults,
  legacyContactHeadline,
  originalTeamCard,
  timelineDefaults,
} from "../../../lib/cms/people-pages";
import { PUBLIC_EMAIL } from "../../../lib/contact/channels";
import { postNavigationDefaults } from "../../../lib/cms/publication";

type Document = Record<string, unknown>;

function fillMissing(doc: Document, defaults: Document) {
  for (const [key, value] of Object.entries(defaults)) doc[key] ??= value;
}

/** Prepare the in-memory staging copy before import. Never write to the source dataset. */
export function preparePeoplePages(docs: Document[]): void {
  for (const doc of docs) {
    if (doc._type === "post") fillMissing(doc, postNavigationDefaults);
    if (doc._type === "aboutPage" && doc._id === "aboutPage") {
      fillMissing(doc, aboutDefaults);
      doc.heroImage ??= { _type: "r2Asset", ...aboutIllustration };
      doc.timelineLabels ??= { _type: "timelineLabels", ...timelineDefaults };
      if (Array.isArray(doc.timelineEntries)) {
        for (const entry of doc.timelineEntries) {
          if (!entry?.images?.length && entry?.image) {
            entry.images = [{ ...entry.image, _key: "original" }];
          }
        }
      }
    }
    if (doc._type === "contactPage" && doc._id === "contactPage") {
      if (!doc.formHref) {
        if (doc.headline === legacyContactHeadline) doc.headline = "Ways to";
        if (Array.isArray(doc.channels)) {
          for (const channel of doc.channels) {
            if (channel?.type === "email" && channel.value === "kamiyonstudio@gmail.com") {
              channel.value = PUBLIC_EMAIL;
            }
          }
        }
      }
      fillMissing(doc, contactDefaults);
    }
    if (doc._type === "teamMember" && doc.usePhoto == null && !doc.inkPortrait) {
      const previous = originalTeamCard(doc._id, doc.role);
      if (previous) {
        doc.usePhoto = false;
        doc.inkPortrait = { _type: "r2Asset", url: previous.url, alt: doc.name };
        if (previous.role) doc.role = previous.role;
      }
    }
  }
}
