import { readFileSync, writeFileSync } from "node:fs";
import { awieDescription, chainyCard, homeCopy, inviteCopy, listingDefaults } from "../../../lib/cms/page-copy";
import { getCatalogBuild, originalStoreLinks } from "../../../lib/cms/fallbacks/project-links";
import { projectDetailDefaults } from "../../../lib/portfolio/detail-labels";
import { gamePreview } from "../../../lib/portfolio/game-preview";
import { mapPortfolio } from "../../../lib/cms/mappers";
import { CANONICAL_SERVICES } from "../../../sanity/schemaTypes/constants";
import { preparePeoplePages } from "./people";
import { prepareShell } from "./shell";
import { prepareServices } from "./services";

type Document = Record<string, unknown> & {_id:string;_type:string};
const fixed = new Set(["homePage","siteSettings","contactPage","aboutPage"]);
const services = new Set<string>(CANONICAL_SERVICES.map(service=>service.documentId));
const ref = (id:string) => ({_type:"reference",_ref:id});

function normalizeLegacyFields(doc: Document) {
  if (doc._type === "post") {
    // The new blog uses the article body and author. Keep retired fields in the source only.
    for (const key of ["categories", "tags", "readingTimeMinutes"]) delete doc[key];
  }
  if (doc.seo && typeof doc.seo === "object") {
    doc.seo = { _type: "seoMetadata", ...doc.seo };
  }
  if (doc._type !== "portfolio") return;
  const gameplay = doc.gameplay as {controls?: unknown; dualStateTable?: {rows?: unknown}} | undefined;
  function typeMembers(members: unknown, type: string) {
    if (Array.isArray(members)) {
      for (const member of members) member._type ??= type;
    }
  }
  typeMembers(doc.credits, "portfolioCredit");
  typeMembers(doc.recognition, "portfolioRecognition");
  typeMembers(gameplay?.controls, "gameplayControl");
  typeMembers(gameplay?.dualStateTable?.rows, "gameplayDualStateRow");
}

function prepare(source: Document[]) {
  const docs = source.filter(doc=>{
    if (fixed.has(doc._type)) return doc._id===doc._type;
    if (doc._type==="service") return services.has(doc._id);
    if (doc._type==="award") return doc.title!=="Award slot";
    if (doc._type==="post") return !["coming-soon","studio-notes-july-update"].includes((doc.slug as {current:string}).current);
    return ["partner","portfolio","teamMember","testimonial","author","category","tag"].includes(doc._type);
  });
  const find = (id:string) => {
    const doc=docs.find(item=>item._id===id);
    if (!doc) throw Error("Missing source record "+id);
    return doc;
  };
  const home=find("homePage");
  home.presentation={...homeCopy,mascot:{_type:"r2Asset",...homeCopy.mascot},inviteImage:{_type:"r2Asset",...homeCopy.inviteImage}};
  home.contactCta = inviteCopy;
  delete home.portfolioItems;
  delete home.testimonials;
  const win = "e93f01c5-1a04-4509-b543-218f8dd55c5e";
  const manila = "d82e371a-ea6f-492e-bad3-d6e9c465fcf1";
  const pgdx = "50495945-8dbf-499c-be37-1f855124f54e";
  Object.assign(find(win), {title:"Best Game Philippines",label:"VOCABU",organization:"GameJamPlus",year:"2025/26"});
  find(pgdx).isPlaceholder=false;
  delete find(pgdx).placeholderLabel;
  home.awards=[win,...(home.awards as {_ref:string}[]).map(entry=>entry._ref).filter(id=>id!==win && id!==manila),manila]
    .map((id,i)=>({...ref(id),_key:"award"+i}));
  for(const partner of docs.filter(doc=>doc._type==="partner")){
    const logo = partner.logo as {url?:string};
    if(logo?.url?.endsWith("d5782ac9-8a35-4c47-a74c-46a4079dc6fa-devcon-laguna-white.png"))
      partner.logo={...logo,url:"/assets/partners/devcon-laguna-black.png",key:undefined};
    if(logo?.url?.endsWith("55df50c8-0bdc-4786-af50-1789c1195584-avax-t1-logo.png"))
      partner.logo={...logo,url:"/assets/partners/avalanche-team1-ph-red.png",key:undefined};
  }
  const projects = docs.filter(doc=>doc._type==="portfolio");
  const cards = projects.map(doc=>{
    const project=mapPortfolio(doc);
    if(!project) throw Error("Invalid project "+doc._id);
    const links=originalStoreLinks(doc._id);
    const build = links.length ? getCatalogBuild(links[0].url) : undefined;
    doc.externalLinks ??= links.map((l,i)=>({...l,_key:"link"+i,_type:"portfolioExternalLink"}));
    doc.detailLabels ??= { ...projectDetailDefaults };
    const slides=gamePreview(project)?.map((name,index)=>({
      _key:"slide"+index,_type:"r2Asset",url:"/assets/game-previews/"+name+".webp",
      alt:project.title+(index===0 ? " title screen" : " gameplay "+index),
    }));
    if(slides) doc.coverImage={_type:"r2Asset",url:slides[0].url,alt:slides[0].alt};
    const card={_key:project.slug.current,_type:"pageCard",project:ref(doc._id),slides};
    return {card,project,status:build?.status,description:build?.description || (project.slug.current==="flappy-awie"?awieDescription:undefined)};
  });
  function featured(slug:string){
    const result=cards.find(item=>item.project.slug.current===slug);
    if(!result) throw Error("Missing featured game "+slug);
    return {...result.card,description:result.description};
  }
  home.cards=[{...chainyCard(true),_type:"pageCard"},featured("vocabu-wildlife-edition"),featured("flappy-awie")];
  docs.push(
    {_id:"gamesPage",_type:"gamesPage",...listingDefaults.gamesPage,cards:[
      {...chainyCard(false),_type:"pageCard"},
      ...cards.filter(({project})=>project.projectType==="original-ip").map(({card,description,status})=>({
        ...card,description,credit:status?"Kamiyon Studio original · "+status:undefined,
      })),
    ]},
    {_id:"portfolioPage",_type:"portfolioPage",...listingDefaults.portfolioPage,cards:cards.map(({card})=>card)},
    {_id:"blogPage",_type:"blogPage",...listingDefaults.blogPage},
  );
  prepareShell(docs);
  preparePeoplePages(docs);
  prepareServices(docs);
  for (const doc of docs) {
    normalizeLegacyFields(doc);
    for (const key of ["_rev","_createdAt","_updatedAt","_system","shareOnSocial","socialCaption"]) delete doc[key];
  }
  const ids = new Set(docs.map(doc=>doc._id));
  const missing = [...JSON.stringify(docs).matchAll(/"_ref":"([^"]+)"/g)].map(m=>m[1]).filter(id=>!ids.has(id));
  if (missing.length) throw Error("Missing referenced records: "+missing.join(", "));
  if(ids.size!==docs.length || (home.awards as unknown[]).length!==7) throw Error("Invalid page selections");
  return docs;
}

// Offline preparation only. The input contains the published perspective of the source site.
const records = prepare(JSON.parse(readFileSync(".next/sanity-published-copy.json","utf8")));
writeFileSync(".next/sanity-new-content.json",JSON.stringify(records));
console.log("Prepared",records.length,"documents for a new, empty website dataset.");
