import type { PortfolioExternalLink } from "../types";

// Verified on the studio's public catalog https://kamiyon-studio.itch.io/
// on 14 December 2026. Only applies to the original documents without a
// links field. New projects and editor-provided arrays are controlled by Studio.
const catalog = new Map([
  ["portfolio-debug-log", "debuglog"],
  ["portfolio-eclipse", "eclipse"],
  ["portfolio-flappy-awie", "flappy-awie"],
  ["portfolio-vocabu-wildlife-edition", "vocabu-wildlife-edition"],
]);

export function originalStoreLinks(id: string): PortfolioExternalLink[] {
  const path = catalog.get(id);
  if (!path) return [];
  return [{
    kind: "store",
    label: path === "vocabu-wildlife-edition" ? "Download on itch.io" : "Play on itch.io",
    url: `https://kamiyon-studio.itch.io/${path}`,
  }];
}
