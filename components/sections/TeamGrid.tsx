import { useId } from "react";

import { Container } from "@/components/ui/Container";
import { TeamMarquee, type TeamProfile } from "@/components/ui/TeamMarquee";
import { WordPullUp } from "@/components/ui/WordPullUp";
import { getCmsImageUrl } from "@/lib/cms/image";
import { editorLink } from "@/lib/cms/editor-link";
import { aboutDefaults, originalTeamCard } from "@/lib/cms/people-pages";
import type { TeamMember } from "@/lib/cms/types";
import { Blossoms, Flowers } from "./Blossoms";

type TeamGridProps = {
  teamMembers: TeamMember[];
  heading?: string;
  profileLabel?: string;
};

/**
 * Atmosphere placeholders when a member has no CMS photo yet.
 * Abstract/creative stills — not portraits — so we never impersonate people.
 */
const TEAM_PLACEHOLDER_IMAGES = [
  "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=1000&auto=format&fit=crop",
] as const;

function isUsefulBio(bio: string | undefined): boolean {
  const trimmed = bio?.trim() ?? "";
  if (!trimmed || trimmed === ".") return false;
  return !/^bio coming soon\.?$/i.test(trimmed);
}

export function mapTeamProfiles(
  members: TeamMember[],
): TeamProfile[] {
  return members.map((member, index) => {
    const original = member.usePhoto === undefined && !member.inkPortrait
      ? originalTeamCard(member._id, member.role) : undefined;
    const ink = member.usePhoto ? null : getCmsImageUrl(member.inkPortrait);
    const photoUrl = ink ?? original?.url ?? getCmsImageUrl(member.photo);
    const href = member.socialLinks
      .filter((link) => !link.isPlaceholder)
      .map((link) => editorLink(link.url))
      .find(Boolean);
    const placeholder =
      TEAM_PLACEHOLDER_IMAGES[index % TEAM_PLACEHOLDER_IMAGES.length]!;

    return {
      id: member._id ?? `${member.name}-${member.order}`,
      title: member.name,
      meta: original?.role ?? member.role,
      imageSrc: photoUrl ?? placeholder,
      imageAlt: (ink ? member.inkPortrait : member.photo)?.alt ?? "",
      ...(isUsefulBio(member.bio) ? { description: member.bio.trim() } : {}),
      ...(href ? { href } : {}),
    };
  });
}

function ShrineRoof() {
  const wing = useId();

  return (
    <svg
      className="team-roof"
      aria-hidden="true"
      viewBox="0 0 1280 184"
      preserveAspectRatio="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {/* Mirror the eaves, tile ribs and brackets across the central gable. */}
      <defs>
        <g id={wing}>
          <path fill="#932a50" d="M65 108H641V157H146L123 177H74V154H56V132Z" />
          <path fill="#f7566f" d="M64 126H641V150H64Z" />
          <path fill="#ffad84" d="M64 145H641V149H64Z" />
          <path fill="#ffbd44" d="M61 135H152V151H126V165H77V151H61Z" />
          <path fill="#ff6370" d="M65 136H147V145H65ZM83 150H120V161H83Z" />

          <path fill="#4c2248" d="M11 65Q130 96 223 31H641V134H157Q28 132 11 65" />
          <path fill="#874267" d="M22 74Q142 98 225 38H641V100H163Q58 104 22 74" />
          <path fill="#68315c" d="M23 75Q140 117 226 52H641V104H164Q60 105 23 75" />
          {Array.from({ length: 16 }, (_, i) => (
            <path
              key={i}
              d={`M${233 + i * 26} 40 Q${213 + i * 27} 80 ${150 + i * 32} 107`}
              fill="none"
              stroke="#a25a7a"
              strokeWidth="5"
            />
          ))}
          <path d="M8 62Q36 110 165 110H641V126H165Q30 126 8 62" fill="#ffb945" />
          <path d="M20 77Q57 110 165 110H640" fill="none" stroke="#fff4b4" strokeWidth="5" />
          <path d="M171 13L223 24H641V47H220Q193 46 171 13" fill="#482044" />
          <path d="M181 19L222 27H641V36H222Q201 35 181 19" fill="#ffbe4e" />
          <circle cx="218" cy="33" r="14" fill="#6f3054" stroke="#492041" strokeWidth="4" />
          <circle cx="218" cy="33" r="7" fill="#ffd363" />
          <path fill="#ffd363" d="M4 56Q14 62 29 56L24 70L41 86L27 96Q10 82 4 56" />
        </g>
      </defs>
      <use href={`#${wing}`} />
      <use href={`#${wing}`} transform="translate(1280) scale(-1 1)" />

      <path fill="#ad3158" d="M449 118Q534 103 640 36Q746 103 831 118L773 145H507Z" />
      <path fill="#ff7188" d="M520 118Q587 97 640 57Q693 97 760 118Z" />
      <path
        d="M433 108C556 114 552 14 640 14S724 114 847 108"
        stroke="#4c2248" strokeWidth="24" fill="none"
      />
      <path
        d="M433 115C556 121 555 21 640 21S724 121 847 115"
        stroke="#ffcc61" strokeWidth="7" fill="none"
      />
      <circle cx="640" cy="99" r="42" fill="#712751" stroke="#ffc44e" strokeWidth="6" />
      <Flowers blooms={[[640, 99, 32, "#fff3dc"]]} />
    </svg>
  );
}

export function TeamGrid({ teamMembers, heading = aboutDefaults.teamHeading, profileLabel }: TeamGridProps) {
  const items = mapTeamProfiles(teamMembers);

  if (!items.length) return null;

  return (
    <section
      id="team"
      aria-labelledby="team-heading"
    >
      <div className="team-branches" aria-hidden><Blossoms branches /></div>
      <Container>
        <WordPullUp
          as="h2"
          id="team-heading"
          words={heading}
          className={heading.length <= 13 ? "whitespace-nowrap" : "wrap-anywhere"}
        />
      </Container>

      <TeamMarquee items={items} profileLabel={profileLabel}>
        <ShrineRoof />
      </TeamMarquee>
    </section>
  );
}
