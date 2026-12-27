import Image from "next/image";
import {getCmsImageUrl} from "@/lib/cms/image";
import type { CmsImage } from "@/lib/cms/types";

export function OpeningImage({image}: {image:CmsImage}) {
  const src = getCmsImageUrl(image);
  return src ? <Image src={src} className="studio-illustration object-contain" width={400} height={320} alt={image.alt || ""} unoptimized/> : null;
}
