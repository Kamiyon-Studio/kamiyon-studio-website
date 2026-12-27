import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { JSDOM } from "jsdom";
import sharp from "sharp";

// Reuse the homepage's SVG artwork without loading the live site or running its animations.
const home = await readFile(process.argv[2] ?? ".next/server/app/index.html", "utf8");
const hero = new JSDOM(home).window.document.querySelector("#home-hero");
const sparkle = hero?.querySelector(".lucide-sparkle")?.outerHTML;
if (!sparkle) throw new Error("Missing hero artwork. Check the rendered homepage.");

function artwork(viewBox, index = 0) {
  const svg = hero.querySelectorAll(`svg[viewBox="0 0 ${viewBox}"]`)[index];
  if (!svg) throw new Error(`Missing homepage illustration (${viewBox}). Check HeroBrand.`);
  return svg.outerHTML;
}

async function embed(path, type) {
  return `data:${type};base64,${await readFile(path, "base64")}`;
}

const logo = await embed("public/logo.svg", "image/svg+xml");
const kami = await embed("public/assets/characters/kami-chan.webp", "image/webp");
const pacifico = await embed("app/(frontend)/fonts/pacifico-latin-400-normal.woff2", "font/woff2");
const css = await readFile("app/globals.css", "utf8");
const confetti = css.match(/--studio-confetti:\s*(.+);/)?.[1] ?? "none";

const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=1200">
<title>Kamiyon Studio</title>
<style>
  @font-face { font-family: Pacifico; src: url("${pacifico}"); }
  body { margin: 0; }
  main {
    --bg-primary: #fff9ef;
    position: relative; margin: 0 auto; width: 1200px; height: 630px; overflow: hidden;
    background: ${confetti}, radial-gradient(ellipse 53% 80% at 26% 38%, #fff9ef 5%, transparent 84%),
                linear-gradient(151deg, #fff1f4 8%, #ffdce8 45%, #ffb4cd);
  }
  main > * { position: absolute; }
  .hills { bottom: -15px; width: 100%; }
  .hills svg { display: block; width: 100%; height: 165px; }
  .left { width: 277px; top: -30px; left: -27px; transform: scaleX(-1); }
  .right { width: 258px; top: -30px; right: -32px; }
  .brand { top: 64px; left: 35px; width: 580px; text-align: center; }
  .logo { display: block; width: 160px; margin: 0 auto 4px; }
  h1 { margin: 0; color: #371633; font: 900 124px/1 system-ui, sans-serif; letter-spacing: -.025em; }
  .script { display: inline-block; position: relative; margin: 32px 0 0 10px;
            font: 102px/1.18 Pacifico; color: #df145a; letter-spacing: normal; transform: rotate(-5deg); }
  .script::after { content: ""; position: absolute; left: 5%; width: 92%; top: 104%; height: 24px;
                   border-top: 6px solid #ff7aaa; border-radius: 50%; transform: rotate(-3deg); }
  h1 svg { width: 65px; margin-left: 25px; transform: rotate(10deg); filter: drop-shadow(0 5px white); }
  .halo { top: 22px; left: 606px; width: 570px; }
  .halo svg > g:first-of-type { translate: -34px 34px; }
  .halo svg > g:nth-of-type(3) { translate: -26px 12px; }
  .kami { top: 35px; left: 611px; width: 560px; filter: drop-shadow(0 16px 12px #93255f25); }
  .star { width: 40px; fill: #ffd041; color: #a74a65; }
  .star svg { width: 100%; height: auto; fill: inherit; stroke-width: 1.4; }
  .one { left: 616px; top: 283px; }
  .two { left: 1125px; top: 193px; }
</style>
<main>
<div class="hills">${artwork("1440 230")}</div>
<div class="left">${artwork("400 290")}</div>
<div class="right">${artwork("400 290", 1)}</div>
<div class="brand">
  <img class="logo" src="${logo}" alt="">
  <h1>Kamiyon<br><span class="script">Studio</span>${artwork("16 14")}</h1>
</div>
<div class="halo">${artwork("500 500")}</div>
<div class="star one">${sparkle}</div>
<div class="star two">${sparkle}</div>
<img class="kami" src="${kami}" alt="Kami-chan waving with a game controller">
</main>
</html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
  await page.setContent(html);
  await page.evaluate(async () => {
    await document.fonts.load("102px Pacifico");
    await Promise.all([...document.images].map(image => image.decode()));
  });
  const image = sharp(await page.screenshot()).resize(1200, 630);
  await image.png({ compressionLevel: 9 }).toFile("lib/seo/kamiyon-studio.png");
  if (process.argv[3]) await writeFile(process.argv[3], html);
} finally {
  await browser.close();
}
