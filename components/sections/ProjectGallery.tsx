import Image from "next/image";
import { getCmsImageUrl } from "@/lib/cms/image";
import type { CmsImage } from "@/lib/cms/types";

type ProjectGalleryProps = {
  gallery: CmsImage[];
};

export function ProjectGallery({ gallery }: ProjectGalleryProps) {
  const images = gallery
    .map((image) => ({ image, url: getCmsImageUrl(image) }))
    .filter((entry): entry is { image: CmsImage; url: string } => Boolean(entry.url));

  if (images.length === 0) {
    return (
      <div
        className="flex aspect-[4/3] items-center justify-center rounded-[var(--radius-card-lg)] border border-dashed border-[var(--border-default)] bg-[var(--bg-secondary)] text-sm text-[var(--text-muted)]"
        aria-hidden="true"
      >
        Gallery coming soon.
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {images.map(({ image, url }, index) => (
        <div
          key={image._key ?? `${url}-${index}`}
          className="relative aspect-video overflow-hidden rounded-[var(--radius-card)] border-4 border-white bg-white shadow-[var(--shadow-md)]"
        >
          <Image
            src={url}
            alt={image.alt ?? ""}
            fill
            sizes="(max-width: 639px) 95vw, (max-width: 1023px) 46vw, 340px"
            className="object-contain"
          />
        </div>
      ))}
    </div>
  );
}
