import { INTERIM_CONTACT_FORM_URL } from "@/lib/contact/channels";
import { editorLink } from "./editor-link";

export const aboutDefaults = {
  titleAccent: "us.",
  storyLabel: "Our story",
  storyHref: "#our-story",
  timelineLabel: "Timeline",
  timelineHref: "#timeline",
  teamLabel: "Our team",
  teamHref: "#team",
  storyHeading: "OUR STORY",
  teamHeading: "Meet the team",
  profileLabel: "View profile",
};

export const aboutIllustration = {
  url: "/assets/characters/kami-sketch.webp",
  alt: "Kami-chan drawing in her cherry blossom sketchbook",
  caption: "Kami-chan, our studio mascot",
};

export const timelineDefaults = {
  emptyMessage: "Milestones will appear here as they are published.",
  rosterHeading: "Roster",
  rosterEmpty: "The team grows as the story unfolds.",
  plannedLabel: "Planned milestone",
  expandLabel: "Read more",
  collapseLabel: "Read less",
};

export const contactDefaults = {
  headlineAccent: "reach us",
  formLabel: "Send a message",
  formHref: INTERIM_CONTACT_FORM_URL,
  formNote: "The Google Form opens in a new tab.",
  privacyLabel: "How your contact information is handled",
  privacyHref: "/privacy",
  faqLabel: "FAQ",
  faqHref: "#faq",
  faqHeading: "Frequently asked",
  faqAccent: "questions",
  unavailableLabel: "Coming soon",
};

/** Only the original Contact document predates the two-part heading. */
export const legacyContactHeadline = "Let’s build something meaningful.";

export function contactChannelHref(type: unknown, value: unknown): string {
  if (typeof value !== "string") return "";
  const destination = value.trim();
  if (type === "email") {
    return /^[^@\s?&#:]+@[^@\s?&#:]+\.[^@\s?&#:]+$/.test(destination)
      ? editorLink(`mailto:${destination}`) : "";
  }
  return /^https:\/\//i.test(destination) ? editorLink(destination) : "";
}

/** Legacy IDs are used only until an editor selects a portrait or a photo. */
const originalPeople: Record<string, { asset: string; originalRole?: string; role?: string }> = {
  "b87273e4-9c93-481b-b053-43f043b4fb57": { asset: "sherwin" },
  "c4d1f20f-400e-4491-a1f6-f47f42644bf2": { asset: "christian" },
  "0bb2c854-592f-45ed-98c9-973d406252ec": { asset: "luis", originalRole: "Co-founder & Producer", role: "Production and 3D art" },
  "27eb3ae1-b771-4331-bd0d-cb87311884c1": { asset: "prince" },
  "ebcc4b8e-892c-48a1-9d42-2cd2c8711ecc": { asset: "ken", originalRole: "Chief Marketing Manger", role: "Marketing" },
  "423de59b-1552-404b-b83f-1000ada30d1a": { asset: "lucky", originalRole: "Community Growth Officer", role: "Community growth" },
  "a7d86b9d-51b9-47e0-ba8a-fcadcbe43b0b": { asset: "danielle" },
  "d1f63d33-155f-4dcf-a56e-917947f72b51": { asset: "paul", originalRole: "Programmer", role: "Programming" },
  "a8e1b907-431d-4c3a-9af3-3676177ad7b9": { asset: "kien" },
};

export function originalTeamCard(id: unknown, role: unknown) {
  const person = typeof id === "string" ? originalPeople[id] : undefined;
  if (!person?.asset) return undefined;
  return {
    url: `/assets/team/${person.asset}.webp`,
    role: role === person.originalRole ? person.role : undefined,
  };
}
