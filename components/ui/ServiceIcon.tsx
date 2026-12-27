import { Brush, Gamepad2, Megaphone, PanelsTopLeft, Sparkle, Users } from "lucide-react";
import Image from "next/image";

import { getCmsImageUrl } from "@/lib/cms/image";
import type { CmsImage } from "@/lib/cms/types";
import { isServiceCategoryValue, type ServiceCategoryValue } from "@/lib/cms/taxonomies";

const stickers = {
  "game-development": { Icon: Gamepad2, color: "#ffe08b" },
  "product-development": { Icon: PanelsTopLeft, color: "#b9e9fb" },
  "ui-design": { Icon: Brush, color: "#e4c2ff" },
  branding: { Icon: Megaphone, color: "#ff9db8" },
  "community-events": { Icon: Users, color: "#aeefcd" },
} satisfies Record<ServiceCategoryValue, { Icon: typeof Gamepad2; color: string }>;

export function ServiceIcon({ slug, image }: { slug: string; image?: CmsImage }) {
  const src = getCmsImageUrl(image);
  const { Icon, color } = isServiceCategoryValue(slug)
    ? stickers[slug]
    : { Icon: Sparkle, color: "#ff9db8" };

  return (
    <span className="service-sticker" style={{ backgroundColor: color }}>
      {src ? <Image src={src} width={64} height={64} alt="" className="size-[1.1em] object-contain" /> : <Icon aria-hidden />}
    </span>
  );
}
