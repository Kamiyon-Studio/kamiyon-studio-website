import { describe, expect, it } from "vitest";
import { portfolioItemsFallback } from "./fallbacks";
import { editorLink } from "./editor-link";
import { mapCards, resolveCards } from "./page-cards";
import { chainyCard, homeContent } from "./page-copy";

describe("Page-specific content", () => {
  it("uses the editor's order and keeps title and slide changes on this page", () => {
    const item = { ...portfolioItemsFallback[0], isPlaceholder: false };
    const ref = { _key:"a", projectSlug:item.slug.current, linked:true };
    const home = mapCards([{...ref,title:"Featured",slides:[{url:"/assets/a.webp"},{url:"/assets/b.webp"}]}, chainyCard(true)])!;
    const games = mapCards([chainyCard(false),ref])!;
    expect(resolveCards(home,[item])[0]).toMatchObject({project:item,card:{title:"Featured"}});
    expect(home[0].slides?.map(image=>image.url)).toEqual(["/assets/a.webp","/assets/b.webp"]);
    expect(resolveCards(games,[item])[1].card.title).toBeUndefined();
    expect(games[0].description).not.toBe(home[1].description);
    expect(resolveCards([], [item])).toEqual([]);
    expect(resolveCards(games,[]).map(x=>x.card.title)).toEqual(["Chainy"]);
  });
  it("omits missing references and invalid media and links", () => {
    expect(mapCards([{ linked:true, title:"Draft", href:"/games" },{ title:"Test", href:"//test" }])).toEqual([]);
    expect(mapCards([{...chainyCard(false),slides:[{url:"https://example.com/unknown.png"}]}])?.[0].slides).toEqual([]);
    expect(homeContent({explore:{label:"Play",href:"javascript:alert(1)"}}).explore).toEqual({label:"Play",href:"/games"});
    expect(editorLink("https://example.org")).toBe("https://example.org");
    expect(editorLink("mailto:test@example.org")).toBe("mailto:test@example.org");
  });
});
