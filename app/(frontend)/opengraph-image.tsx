import { DEFAULT_SOCIAL_IMAGE } from "@/lib/seo/constants";
import { renderDefaultOgImage } from "@/lib/seo/og-image";

export const size = { width: DEFAULT_SOCIAL_IMAGE.width, height: DEFAULT_SOCIAL_IMAGE.height };
export const contentType = DEFAULT_SOCIAL_IMAGE.type;
export const alt = DEFAULT_SOCIAL_IMAGE.alt;

export default function OpengraphImage() {
  return renderDefaultOgImage();
}
