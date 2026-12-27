import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { TeamMember } from "@/lib/cms/types";
import { mapTeamProfiles, TeamGrid } from "./TeamGrid";

vi.mock("embla-carousel-react", () => ({ default: () => [null, undefined] }));

vi.mock("@/lib/cms/image", () => ({
  getCmsImageUrl: vi.fn((image?: { url?: string } | null) =>
    image?.url ? image.url : null,
  ),
}));

vi.mock("@/components/ui/WordPullUp", () => ({
  WordPullUp: ({
    words,
    as: Tag = "h1",
    id,
    className,
  }: {
    words: string;
    as?: "h1" | "h2" | "h3";
    id?: string;
    className?: string;
  }) => (
    <Tag id={id} className={className}>
      {words}
    </Tag>
  ),
}));

const members: TeamMember[] = [
  {
    _type: "teamMember",
    name: "Jane Dela Cruz",
    role: "Founder",
    bio: "",
    socialLinks: [],
    order: 1,
    isPlaceholder: false,
  },
  {
    _type: "teamMember",
    name: "Sam Reyes",
    role: "Lead Designer",
    bio: "Designs product systems.",
    socialLinks: [
      {
        platform: "linkedin",
        url: "https://linkedin.com/in/sam",
        label: "LinkedIn",
      },
    ],
    order: 2,
    isPlaceholder: false,
  },
];

describe("TeamGrid", () => {
  it("places every member under one shared decorative roof", () => {
    render(<TeamGrid teamMembers={members} />);

    const team = screen.getByRole("group", { name: "Team portraits" });
    expect(team.querySelectorAll("svg.team-roof[aria-hidden='true']")).toHaveLength(1);
    expect(team.querySelectorAll(".team-track > button")).toHaveLength(members.length);
    expect(screen.getByText(/Jane Dela Cruz/)).toBeInTheDocument();
    expect(screen.getByText(/Founder/)).toBeInTheDocument();
    expect(screen.getByText(/Sam Reyes/)).toBeInTheDocument();
    expect(screen.getByText(/Lead Designer/)).toBeInTheDocument();
  });

  it("renders Meet the team as a single-line display heading without intro copy", () => {
    render(<TeamGrid teamMembers={members} />);

    const heading = screen.getByRole("heading", {
      level: 2,
      name: "Meet the team",
    });
    expect(heading).toHaveClass("whitespace-nowrap");
    expect(
      screen.queryByText(/six multidisciplinary members/i),
    ).not.toBeInTheDocument();
  });

  it("sets the #team anchor id for in-page navigation", () => {
    const { container } = render(<TeamGrid teamMembers={members} />);

    expect(container.querySelector("#team")).not.toBeNull();
  });

  it("does not paint a grey secondary section background", () => {
    const { container } = render(<TeamGrid teamMembers={members} />);
    const section = container.querySelector("#team");

    expect(section?.className).not.toMatch(/bg-\[var\(--bg-secondary\)\]/);
    expect(section?.className).not.toMatch(/bg-neutral-/);
  });

  it("renders duplicate-name members with unique keys via _id", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const duplicateNames: TeamMember[] = [
      {
        _type: "teamMember",
        _id: "member-a",
        name: "Sherwin Limosnero",
        role: "CEO",
        bio: "",
        socialLinks: [],
        order: 1,
        isPlaceholder: false,
      },
      {
        _type: "teamMember",
        _id: "member-b",
        name: "Sherwin Limosnero",
        role: "CEO",
        bio: "",
        socialLinks: [],
        order: 2,
        isPlaceholder: false,
      },
    ];

    render(<TeamGrid teamMembers={duplicateNames} />);

    expect(screen.getAllByText(/Sherwin Limosnero/)).toHaveLength(2);
    expect(consoleError).not.toHaveBeenCalledWith(
      expect.stringContaining("same key"),
      expect.anything(),
      expect.anything(),
    );
    consoleError.mockRestore();
  });
});

describe("mapTeamProfiles", () => {
  it("keeps edited roles and portraits for legacy IDs, and skips unavailable or unsafe profile links", () => {
    const person = {
      ...members[0]!,
      _id: "0bb2c854-592f-45ed-98c9-973d406252ec",
      name: "Luis Cabrido III",
      role: "Studio artist",
      photo: { url: "/assets/photo.webp" },
      inkPortrait: { url: "/assets/ink.webp", alt: "A portrait" },
      socialLinks: [
        { platform: "x" as const, label: "X", url: "javascript:alert(1)" },
        { platform: "github" as const, label: "GitHub", url: "https://example.com", isPlaceholder: true },
      ],
    };
    const [portrait, photo] = mapTeamProfiles([person, { ...person, usePhoto: true }]);
    expect(portrait).toMatchObject({ meta: "Studio artist", imageSrc: "/assets/ink.webp", imageAlt: "A portrait" });
    expect(portrait?.href).toBeUndefined();
    expect(photo?.imageSrc).toBe("/assets/photo.webp");
  });

  it("uses the ink portrait only for the matching CMS id, even with duplicate names", () => {
    const member = {
      ...members[0]!,
      name: "Sherwin Limosnero",
      photo: { url: "https://media.kamiyonstudio.com/team/profile.jpg", alt: "Sherwin" },
    };
    const items = mapTeamProfiles([
      { ...member, _id: "another-member" },
      { ...member, _id: "b87273e4-9c93-481b-b053-43f043b4fb57" },
    ]);

    expect(items.map((item) => item.imageSrc)).toEqual([
      member.photo.url,
      "/assets/team/sherwin.webp",
    ]);
  });

  it("maps name/role/bio and skips placeholder bios", () => {
    const items = mapTeamProfiles([
      {
        _type: "teamMember",
        _id: "a",
        name: "Ada",
        role: "CEO",
        bio: "Bio coming soon.",
        socialLinks: [],
        order: 1,
        isPlaceholder: true,
      },
      {
        _type: "teamMember",
        _id: "b",
        name: "Sam",
        role: "CTO",
        bio: "Builds platforms.",
        photo: {
          url: "https://media.kamiyonstudio.com/team/sam.jpg",
          alt: "Sam",
        },
        socialLinks: [{ platform: "x", url: "https://x.com/sam", label: "X" }],
        order: 2,
        isPlaceholder: false,
      },
    ]);

    expect(items[0]).toMatchObject({
      id: "a",
      title: "Ada",
      meta: "CEO",
    });
    expect(items[0]?.description).toBeUndefined();
    expect(items[0]?.imageSrc).toContain("images.unsplash.com");

    expect(items[1]).toMatchObject({
      id: "b",
      title: "Sam",
      meta: "CTO",
      description: "Builds platforms.",
      imageSrc: "https://media.kamiyonstudio.com/team/sam.jpg",
      href: "https://x.com/sam",
    });
  });
});
