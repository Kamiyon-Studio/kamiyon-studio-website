import type { Portfolio } from "@/lib/cms/types";
import { getCmsImageUrl } from "@/lib/cms/image";

// The first frame is also the still cover for reduced motion and project headers.
const previews: Partial<Record<string, readonly [string, string, string]>> = {
  chainy: ["chainy", "chainy-pier", "chainy-friends"],
  "flappy-awie": ["flappy-awie", "flappy-awie-flight", "flappy-awie-start"],
  "vocabu-wildlife-edition": ["vocabu", "vocabu-letters", "vocabu-animals"],
  "debug-log": ["debug-log", "debug-log-target", "debug-log-card"],
  eclipse: ["eclipse", "eclipse-jump", "eclipse-cavern"],
};

export function gamePreview(project?: Portfolio) {
  if (!project) return previews.chainy;
  const slug = project.slug.current;
  if (project.serviceType !== "game-development" || !Object.hasOwn(previews, slug)) return;

  // A newly uploaded CMS cover takes precedence over the original catalog artwork.
  const cover = getCmsImageUrl(project.coverImage);
  if (cover && !cover.endsWith(`/portfolio/${slug}/cover.png`) && !cover.endsWith(`/portfolio/${slug}/cover.jpg`)) return;
  return previews[slug];
}
