import { ContactCard } from "@/components/ui/ContactCard";
import type { ContactChannel } from "@/lib/cms/types";

type ContactMethodsProps = {
  channels: ContactChannel[];
  ctaNote?: string;
  unavailableLabel?: string;
};

export function ContactMethods({ channels, ctaNote, unavailableLabel }: ContactMethodsProps) {
  const emailFirst = channels.toSorted(
    (a, b) => Number(b.type === "email") - Number(a.type === "email"),
  );

  return (
    <>
      {emailFirst.length > 0 && (
        <ul
          aria-label="Contact channels"
          className="@container mt-4 flex flex-wrap justify-center gap-2.5 min-[801px]:justify-start"
        >
          {emailFirst.map((channel, index) => (
            <li
              key={`${channel.type}-${index}`}
              className={channel.type === "email" ? "w-full" : "min-w-0 max-w-24 basis-[27%] @min-[25rem]:basis-[calc(20%_-_0.5rem)]"}
            >
              <ContactCard channel={channel} unavailableLabel={unavailableLabel} />
            </li>
          ))}
        </ul>
      )}
      {ctaNote ? (
        <p className="mt-4 text-sm text-[var(--text-secondary)]">{ctaNote}</p>
      ) : null}
    </>
  );
}
