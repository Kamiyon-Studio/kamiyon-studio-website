import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

const production = "https://kamiyonstudio.com";
const staging = "https://kamiyon-studio-website-staging.limosnerosherwin.workers.dev";
const [target, localOrigin] = process.argv.slice(2);
assert(["production", "staging"].includes(target), "Specify production or staging");
const live = target === "production";
const canonical = live ? production : staging;
if (localOrigin) assert.match(localOrigin, /^http:\/\/127\.0\.0\.1:\d+$/);
const origin = localOrigin || canonical;

async function request(path, status = 200) {
  const url = new URL(path, origin);
  assert.equal(url.origin, origin);
  const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, status, `${path} returned HTTP ${response.status}, expected ${status}`);
  return response;
}

async function xml(path) {
  const response = await request(path);
  assert.match(response.headers.get("content-type") || "", /xml/, path);
  return new JSDOM(await response.text(), { contentType: "text/xml" }).window.document;
}

const robots = await (await request("/robots.txt")).text();
const sitemap = await xml("/sitemap.xml");
const locations = Array.from(sitemap.querySelectorAll("loc"), (el) => el.textContent);
const paths = new Set(["/", "/games", "/about", "/services", "/portfolio", "/blog", "/contact", "/privacy", "/terms"]);
if (live) {
  assert(robots.includes(`Sitemap: ${production}/sitemap.xml`));
  assert.match(robots, /^Allow: \/\s*$/im);
  assert.doesNotMatch(robots, /^Disallow: \/\s*$/im);
  assert.equal(new Set(locations).size, locations.length, "Duplicate sitemap URL");
  for (const path of paths) {
    assert(locations.includes(path === "/" ? production : production + path), `Missing ${path} in sitemap`);
  }
  for (const location of locations) {
    const url = new URL(location);
    assert.equal(url.origin, production);
    assert(!url.search && !url.hash && !/^\/(api|studio|admin|motion-lab)(\/|$)/.test(url.pathname));
    paths.add(url.pathname);
  }
} else {
  assert.match(robots, /^Disallow: \/\s*$/im);
  assert.equal(locations.length, 0);
}
const feed = await xml("/feed.xml");
assert(feed.querySelector("rss > channel"));
for (const link of feed.querySelectorAll("item > link")) {
  assert.equal(new URL(link.textContent).origin, production);
  if (live) assert(locations.includes(link.textContent), "RSS item missing from sitemap");
}
const studio = await request("/studio", 307);
assert.equal(new URL(studio.headers.get("location")).origin, live ? "https://kamiyon-web.sanity.studio" : "https://kamiyon-web-staging.sanity.studio");
const image = await request("/social-image");
assert.match(image.headers.get("content-type") || "", /^image\/png/);
assert((await image.arrayBuffer()).byteLength > 0);

const listed = new Set(locations.map((location) => new URL(location).pathname));
const samples = ["/blog/coming-soon", "/blog/studio-notes-july-update"];
for (const path of samples) {
  assert(!listed.has(path), `Sample article in sitemap: ${path}`);
  assert(!Array.from(feed.querySelectorAll("item > link")).some((link) =>
    new URL(link.textContent).pathname === path), `Sample article in feed: ${path}`);
  await request(path, 404);
}
for (const path of paths) {
  const response = await request(path);
  const directives = response.headers.get("x-robots-tag") || "";
  if (!live) assert.match(directives, /noindex/i, path);
  const { window } = new JSDOM(await response.text());
  try {
    const doc = window.document;
    const meta = (key) => doc.querySelector(`meta[name="${key}"],meta[property="${key}"]`)?.content;
    const expected = new URL(path, canonical).href;
    assert.equal(new URL(doc.querySelector('link[rel="canonical"]')?.href).href, expected, path);
    assert.equal(new URL(meta("og:url")).href, expected, path);
    assert(doc.title && meta("description") && meta("og:image") && meta("twitter:image"), `Missing metadata on ${path}`);
    assert.equal(doc.querySelectorAll("main h1").length, 1, path);
    if (live) {
      const indexable = !/noindex/i.test(`${directives} ${meta("robots")}`);
      assert.equal(indexable, listed.has(path), `Sitemap and indexing conflict on ${path}`);
    }
    const schemas = Array.from(doc.querySelectorAll('script[type="application/ld+json"]'),
      (el) => JSON.parse(el.textContent)["@type"]);
    for (const type of ["Organization", "WebSite"]) assert(schemas.includes(type), `${path} lacks ${type}`);
    for (const [prefix, type] of [["/portfolio/", "CreativeWork"], ["/services/", "Service"], ["/blog/", "BlogPosting"]]) {
      if (path.startsWith(prefix)) assert(schemas.includes(type), `${path} lacks ${type}`);
    }
    for (const anchor of doc.querySelectorAll('a[href^="/"]')) {
      const href = anchor.getAttribute("href");
      assert(!samples.includes(href), `Link to sample article on ${path}`);
      if (/^\/(blog|portfolio|services)\/[a-z0-9_-]+$/i.test(href)) paths.add(href);
    }
  } finally {
    window.close();
  }
}
console.log(`Verified ${paths.size} pages on ${origin}, ${locations.length} sitemap entries, RSS, hidden samples, Studio redirect and PNG preview.`);
