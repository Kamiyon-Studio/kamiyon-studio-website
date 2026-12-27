import { ITCH_URL } from "@/lib/contact/channels";
import type { PortfolioExternalLink } from "../types";

// Verified public builds can differ from a project's development platform.
const catalog = [
  {
    id: "portfolio-debug-log",
    url: `${ITCH_URL}debuglog`,
    label: "Play in browser",
    status: "In development",
    description: "Catch floating letters and drag them into unfinished words. Each word changes the rules of the game.",
  },
  {
    id: "portfolio-eclipse",
    url: `${ITCH_URL}eclipse`,
    label: "Play in browser",
    status: "Browser prototype",
    description: "Put on a mask to reveal new platforms, then switch between grounded jumps and weightless movement.",
  },
  {
    id: "portfolio-vocabu-wildlife-edition",
    url: `${ITCH_URL}vocabu-wildlife-edition`,
    label: "Download for Windows",
    status: "Windows release",
    description: "Fill in the missing letters in each animal’s name, then sort the cards by what the animals eat.",
  },
  { id: "portfolio-flappy-awie", url: `${ITCH_URL}flappy-awie`, label: "Play on itch.io" },
];

// Only for original documents without a links field. An explicit empty array stays empty.
export function originalStoreLinks(id: string): PortfolioExternalLink[] {
  const entry = catalog.find((item) => item.id === id);
  return entry ? [{ kind: "store", label: entry.label, url: entry.url }] : [];
}

export function getCatalogBuild(url: string) {
  return catalog.find((item) => item.url === url);
}
