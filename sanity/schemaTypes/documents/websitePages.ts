import { defineArrayMember, defineField, defineType } from "sanity";
import { editorLink } from "@/lib/cms/editor-link";

const line = (name: string, title: string) => defineField({name, title, type:"string"});
const copy = (name: string, title: string) => defineField({name, title, type:"text", rows:3});
const image = (name: string, title: string) => defineField({name, title, type:"r2Asset"});
const link = (name: string, title: string) => defineField({
  name, title, type:"string", description:"Use a page path such as /games or a complete https:// address.",
  validation: rule => rule.custom(value => !value || !!editorLink(value) || "Enter a valid website or page link."),
});
const button = (name: string, title: string) => defineField({
  name, title, type:"object", fields:[line("label","Button text"),link("href","Destination")],
  options:{collapsible:true,collapsed:true},
  preview:{select:{title:"label",subtitle:"href"}},
});

export const opening = defineField({
  name:"presentation",title:"Homepage text and pictures",type:"object",
  fields:[
    line("heroTitle","Opening headline"),line("heroAccent","Handwritten ending"),
    copy("intro","Introduction"),image("mascot","Mascot"),line("greetingLabel","Mascot button description"),
    defineField({name:"greetings",title:"Greetings when tapped",type:"array",of:[defineArrayMember({type:"string"})]}),
    button("explore","First button"),button("servicesLink","Second button"),
    line("partnersHeading","Partner heading"),line("gamesHeading","Games heading"),button("moreGames","All games button"),
    line("servicesHeading","Services heading"),copy("servicesIntro","Services introduction"),
    button("allServices","Services button"),button("discuss","Discuss a project button"),
    line("awardsHeading","Awards heading"),image("inviteImage","Closing illustration"),button("work","Work button"),
  ],
});

export function validateCardProjects(cards?: readonly unknown[]) {
  const seen = new Set<string>();
  for (const card of cards ?? []) {
    const id = (card as { project?: { _ref?: string } } | null)?.project?._ref;
    if (!id) continue;
    if (seen.has(id)) return "Use each project only once on this page. Remove the duplicate card.";
    seen.add(id);
  }
  return true;
}

export const pageCards = (portfolio = false) => defineField({
  name:"cards",title:portfolio ? "Project cards" : "Game cards",type:"array",
  description:"Drag to reorder. Edits here affect this page only. Clear the list to hide all cards.",
  validation: rule => rule.custom(validateCardProjects),
  of:[defineArrayMember({
    type:"object",name:"pageCard",title:"Card",
    fields:[
      defineField({name:"project",title:"Use project details",type:"reference",to:[{type:"portfolio"}],
        options: {
          filter: portfolio
            ? "coalesce(isPlaceholder, false) == false"
            : "coalesce(isPlaceholder, false) == false && serviceType == 'game-development'",
        },
        description: portfolio
          ? "Choose a project. Leave other fields blank to keep its content."
          : "Choose a game, or leave this blank and add your own title and destination.",
        validation:rule => portfolio ? rule.required() : rule}),
      line("title","Display title"),copy("description","Introduction"),
      line("credit","Credit line"),
      ...(!portfolio ? [line("partner","Partner name"),link("partnerHref","Partner link")] : []),
      link("href","Card destination"),
      defineField({name:"slides",title:"Cover and slideshow",type:"array",
        description:"The first image is the cover. Drag to reorder. Add up to two more images for a slideshow.",
        of:[defineArrayMember({type:"r2Asset"})],validation:r=>r.max(3)}),
      ...(!portfolio ? [button("primary","Main button"),button("secondary","Second button")] : [line("viewLabel","Button text")]),
    ],
    preview:{select:{title:"title",original:"project.title",subtitle:"credit"},prepare({title,original,subtitle}){
      return {title:title || original || "New card",subtitle:subtitle || original};
    }},
    validation:rule=>rule.custom(value=>!value || value.project || (value.title && value.href) ? true : "Choose a project or add both a title and a destination."),
  })],
});

function listing(name: "gamesPage" | "portfolioPage" | "blogPage", title: string) {
  return defineType({name,title,type:"document",fields:[
    line("title","Heading"),line("accent","Handwritten ending"),copy("description","Introduction"),
    image("illustration","Opening image (optional)"),button("action","Page button"),
    ...(name==="blogPage" ? [] : [pageCards(name==="portfolioPage")]),
    ...(name==="gamesPage" ? [] : [line("empty","Empty list message")]),
    ...(name==="portfolioPage" ? [line("viewProject","Default button text"),line("noMatches","Empty filter message"),button("back","Back button")] : []),
    defineField({name:"seo",title:"Search and sharing",type:"seoMetadata"}),
  ],preview:{prepare:()=>({title})}});
}

function notice(name:"privacyPage"|"termsPage",title:string) {
  return defineType({name,title,type:"document",fields:[
    line("title","Heading"),line("accent","Handwritten ending"),
    defineField({name:"updated",title:"Last updated",type:"date",validation:r=>r.required()}),
    defineField({name:"body",title:"Page text",type:"blogBody",validation:r=>r.required().min(1)}),
    defineField({name:"seo",title:"Search and sharing",type:"seoMetadata"}),
  ],preview:{prepare:()=>({title})}});
}

export const websitePages = [
  listing("gamesPage","Games page"),listing("portfolioPage","Portfolio page"),
  listing("blogPage","Blog page"),notice("termsPage","Website terms"),notice("privacyPage","Privacy notice"),
];
