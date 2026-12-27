import { Badge } from "@/components/ui/Badge";
import {
  SocialPlatformIcon,
  SOCIAL_PLATFORM_LABELS,
} from "@/components/ui/social-platform-icons";
import type { ContactChannel } from "@/lib/cms/types";
import { contactChannelHref, contactDefaults } from "@/lib/cms/people-pages";

const CHANNEL_LABELS: Record<ContactChannel["type"], string> =
  SOCIAL_PLATFORM_LABELS;

type ContactCardProps = {
  channel: ContactChannel;
  unavailableLabel?: string;
};

export function ContactCard({ channel, unavailableLabel = contactDefaults.unavailableLabel }: ContactCardProps) {
  const isEmail = channel.type === "email";
  const value = channel.value.trim();
  const href = contactChannelHref(channel.type, value);
  const isPlaceholder = channel.isPlaceholder || !href;
  const cardClasses = isEmail
    ? "inline-flex min-h-11 max-w-full items-center gap-2 text-base font-bold underline underline-offset-4 hover:text-sakura-ink md:text-lg"
    : "flex h-full min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border border-[var(--border-default)] bg-ivory py-2 text-[0.8125rem] font-bold shadow-[0_3px_#e982a4] transition-colors hover:bg-[#ffe6a7] focus-visible:bg-[#ffe6a7]";

  const content = (
    <>
      <SocialPlatformIcon platform={channel.type} size={21} className="shrink-0 text-sakura-ink" />
      <span className={isEmail && !isPlaceholder ? "sr-only" : "max-w-full wrap-anywhere"}>
        {channel.label || CHANNEL_LABELS[channel.type]}
      </span>
      {isPlaceholder && (
        <Badge variant="placeholder" className="max-w-full whitespace-normal">{unavailableLabel}</Badge>
      )}
      {isEmail && !isPlaceholder && <span className="min-w-0 wrap-anywhere">{value}</span>}
    </>
  );

  if (isPlaceholder) {
    return (
      <span className={`${cardClasses} cursor-not-allowed opacity-70`} aria-disabled="true">
        {content}
      </span>
    );
  }

  return (
    <a
      href={href}
      target={isEmail ? undefined : "_blank"}
      rel={isEmail ? undefined : "noopener noreferrer"}
      className={cardClasses}
    >
      {content}
    </a>
  );
}
