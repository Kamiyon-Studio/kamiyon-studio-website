import { Badge } from "@/components/ui/Badge";
import {
  SocialPlatformIcon,
  SOCIAL_PLATFORM_LABELS,
} from "@/components/ui/social-platform-icons";
import type { ContactChannel } from "@/lib/cms/types";

const CHANNEL_LABELS: Record<ContactChannel["type"], string> =
  SOCIAL_PLATFORM_LABELS;

type ContactCardProps = {
  channel: ContactChannel;
};

function getHref(channel: ContactChannel): string {
  if (channel.isPlaceholder) {
    return "#";
  }

  return channel.type === "email" ? `mailto:${channel.value}` : channel.value;
}

const cardClasses =
  "grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1 border-t border-[var(--border-default)] py-5 hover:border-sakura focus-visible:outline-offset-2";

export function ContactCard({ channel }: ContactCardProps) {
  const isPlaceholder = Boolean(channel.isPlaceholder);

  const content = (
    <>
      <span
        aria-hidden="true"
        className="row-span-2 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-accent)] text-sakura-ink"
      >
        <SocialPlatformIcon platform={channel.type} size={22} />
      </span>
      <span className="font-display text-base font-semibold text-[var(--text-primary)]">
        {channel.label || CHANNEL_LABELS[channel.type]}
      </span>
      {isPlaceholder ? (
        <Badge variant="placeholder">Coming soon</Badge>
      ) : (
        <span className="min-w-0 text-sm text-[var(--text-secondary)] [overflow-wrap:anywhere]">
          {channel.value}
        </span>
      )}
    </>
  );

  if (isPlaceholder) {
    return (
        <span
          className={`${cardClasses} cursor-not-allowed opacity-70`}
          aria-disabled="true"
        >
          {content}
        </span>
    );
  }

  return (
      <a
        href={getHref(channel)}
        target={channel.type === "email" ? undefined : "_blank"}
        rel={channel.type === "email" ? undefined : "noopener noreferrer"}
        className={cardClasses}
      >
        {content}
      </a>
  );
}
