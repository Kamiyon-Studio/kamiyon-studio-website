import { editorLink } from "./editor-link";
import { getCmsImageUrl } from "./image";
import type { CmsImage } from "./types";

export const homeCopy = {
  heroTitle: "Games with", heroAccent: "heart.",
  intro: "We’re Kamiyon Studio, an indie team in the Philippines making original games and creating playful experiences for clients.",
  mascot: { url: "/assets/characters/kami-chan.webp", alt: "Kami-chan, Kamiyon Studio’s mascot, waving with a game controller" },
  greetingLabel: "Say hi to Kami-chan", greetings: ["Let’s play!", "Hi there!", "Yay!"],
  explore: {label: "Explore games", href: "/games"},
  servicesLink: {label: "Our services", href: "/services"},
  partnersHeading: "Studio partners",
  gamesHeading: "Our games.",
  moreGames: {label: "See all games", href: "/games"},
  servicesHeading: "Our services.",
  servicesIntro: "Bring us a game idea, a design brief or a working prototype. We can build your first playable version, design the interface or create a visual identity.",
  allServices: {label: "All services", href: "/services"},
  discuss: {label: "Discuss a project", href: "/contact"},
  awardsHeading: "Awards & recognition",
  inviteImage: {url: "/assets/characters/kami-sketch.webp", alt: ""},
  work: {label: "View our work", href: "/portfolio"},
};

export const inviteCopy = {
  title: "Have a game in mind?",
  body: "Bring a lesson, a story or a mascot. We’ll sketch the characters, design the interface and build a prototype you can play.",
  ctaLabel: "Start a project", ctaHref: "/contact",
};

export const listingDefaults = {
  gamesPage: {
    title: "Our", accent: "games.",
    description: "Play a Kamiyon original or join Chainy’s first adventure with Cryptita Plays.",
    action: {label: "Full catalog on itch.io", href: "https://kamiyon-studio.itch.io/"},
    seo: { title: "Our games", description: "Play Kamiyon Studio originals in your browser, download a Windows game or join the Chainy Android beta with Cryptita Plays." },
  },
  portfolioPage: {
    title: "Our", accent: "portfolio.",
    description: "Explore original games and client projects, from educational word puzzles to branded arcade games.",
    action: {label: "Find a game to play", href: "/games"},
    seo: {title: "Portfolio", description: "Explore Kamiyon Studio’s original games and client projects, with gameplay, design decisions, credits and playable builds."},
    empty: "Projects coming soon.", noMatches: "No projects match this filter yet.", back: {label:"Back to home", href:"/"},
    viewProject: "View case study",
  },
  blogPage: {
    title: "Studio", accent: "blog.",
    description: "Studio news, game development stories, and notes from our team.",
    action: {label:"Subscribe via RSS",href:"/feed.xml"},
    seo: {title: "Blog", description: "Studio updates, announcements, and notes from Kamiyon Studio."},
    empty: "Posts coming soon.",
  },
};

export type PageAction = {label: string; href: string};

export function pageAction(input: Partial<PageAction> | undefined, fallback: PageAction): PageAction {
  return { label: input?.label?.trim() || fallback.label, href: editorLink(input?.href, fallback.href) };
}

export function homeContent(input?: Partial<typeof homeCopy>) {
  const copy = { ...homeCopy };
  for (const key of Object.keys(homeCopy) as (keyof typeof homeCopy)[]) {
    const value = input?.[key];
    const initial = homeCopy[key];
    if (typeof value === "string" && value.trim()) Object.assign(copy, { [key]: value.trim() });
    if (typeof initial === "object" && "href" in initial) {
      Object.assign(copy, { [key]: pageAction(value as PageAction, initial) });
    }
    if (typeof initial === "object" && "url" in initial) {
      const url = getCmsImageUrl(value as CmsImage);
      if (url) Object.assign(copy, { [key]: { url, alt: (value as CmsImage).alt ?? initial.alt } });
    }
  }
  if (input?.greetings?.length) copy.greetings = input.greetings;
  return copy;
}

export const awieDescription = "Guide Awie through the gaps in a one-button arcade game built for the student group’s events.";

export function chainyCard(home: boolean) {
  const site = "https://itschainy.vercel.app/";
  return {
    _key:"chainy", title:"Chainy", credit:"In development with", href:site,
    partner:"Cryptita Plays",partnerHref:"https://cryptitaplays.com/",
    description: "Join Chainy on an offline adventure through Web3, blockchain and AI with mini-games and quizzes." +
      (home ? "" : " The Android beta covers Web3. We also run playtests at schools and community events."),
    primary:{label:"Try the Android beta",href:site+"#beta"},
    secondary:{label:"Host a playtest",href:site+"#host"},
    slides:["chainy","chainy-pier","chainy-friends"].map((name,index)=>({
      _key:"image"+index, _type:"r2Asset", url:"/assets/game-previews/"+name+".webp",
      alt:["Chainy title screen","Chainy exploring the pier","Chainy and Cryptita Plays"][index],
    })),
  };
}
