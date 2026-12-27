import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DEFAULT_SOCIAL_IMAGE } from "./constants";

// Next prerenders all three routes from the same PNG. Chromium only runs when
// regenerating the artwork with scripts/media/social-image.mjs.
export async function renderDefaultOgImage() {
  const png = await readFile(join(process.cwd(), "lib/seo/kamiyon-studio.png"));
  return new Response(png, { headers: { "Content-Type": DEFAULT_SOCIAL_IMAGE.type } });
}
