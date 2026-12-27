import { expect, test } from "./fixtures";

test("Kit loads once and waits for the menu before taking keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("/");
  const embed = page.locator('script[data-uid="e34fadb1bb"]');
  await expect(embed).toHaveAttribute("src", "https://kamiyon-studio.kit.com/e34fadb1bb/index.js");
  await page.getByRole("link", { name: "See all games" }).click();
  await expect(page).toHaveURL(/\/games$/);
  await expect(embed).toHaveCount(1);

  // Reproduce the DOM Kit adds and its timer without a live subscriber list.
  await page.evaluate(() => {
    const overlay = document.createElement("div");
    overlay.className = "formkit-overlay";
    overlay.style.cssText = "position: fixed; inset: 0; display: none";
    overlay.innerHTML = `<div class="formkit-modal">
      <form data-uid="e34fadb1bb"><input type="email" aria-label="Email Address"></form>
      <button data-formkit-close>Close</button>
    </div>`;
    overlay.querySelector("button")!.onclick = () => { overlay.style.display = "none"; };
    document.body.appendChild(overlay);
  });
  const menu = page.getByRole("button", { name: "Open menu" });
  await menu.click();
  await expect(page.getByRole("dialog", { name: "Site navigation" })).toBeVisible();
  await page.locator(".formkit-overlay").evaluate((el) => { el.style.display = "flex"; });
  const email = page.getByRole("textbox", { name: "Email Address" });
  await expect(page.locator(".formkit-overlay")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Newsletter signup" })).toBeVisible();
  await expect(email).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: "Close", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(email).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(email).toBeHidden();
  await expect(menu).toBeFocused();
});

test("desktop shortcuts navigate after closing the burger panel", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const dialog = page.getByRole("dialog", { name: "Site navigation" });
  await expect(dialog.getByRole("link", { name: "Get in touch" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  const nav = page.getByRole("navigation", { name: "Primary", exact: true });
  for (const [label, path] of [["Explore games", "/games"], ["Work", "/portfolio"], ["Services", "/services"], ["Start a project", "/contact"]] as const) {
    await nav.getByRole("link", { name: label, exact: true }).click();
    await page.waitForURL(path);
    await expect(page.locator("main h1")).toBeVisible();
  }
});

test("project details fit a narrow phone including gameplay tables", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/portfolio");
  const links = await page.locator('main a[href^="/portfolio/"]').evaluateAll(
    (anchors) => anchors.map((a) => a.getAttribute("href")!),
  );
  expect(links.length).toBeGreaterThan(0);
  for (const path of new Set(links)) {
    await page.goto(path);
    await expect(page.locator("main h1")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(320);
  }
});

test("contact channels fit a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/contact");
  const methods = page.locator("#methods");
  await methods.scrollIntoViewIfNeeded();
  await expect(page.getByText("This effect is not optimized for mobile.", { exact: false })).toHaveCount(0);
  const cards = methods.getByRole("link");
  expect(await cards.count()).toBeGreaterThan(0);
  for (const card of await cards.all()) {
    expect(await card.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
});

test("the reduced motion menu covers the page on mobile", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({width:320, height:750});
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const dialog = page.getByRole("dialog", { name: "Site navigation" });
  await expect(dialog.locator(".backdrop-layer").last()).toHaveCSS("transform", "none");
  await expect(dialog.locator(".overlay")).toHaveCSS("opacity", "1");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
});

test("navigation contains keyboard focus and restores the trigger", async ({
  page,
}) => {
  await page.goto("/contact");
  const trigger = page.getByRole("button", { name: "Open menu" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Site navigation" });
  await dialog.getByRole("link", { name: "Get in touch" }).focus();
  await page.keyboard.press("Tab");
  await expect
    .poll(() => dialog.evaluate((el) => el.contains(document.activeElement)))
    .toBe(true);
  await page.keyboard.press("Shift+Tab");
  await expect
    .poll(() => dialog.evaluate((el) => el.contains(document.activeElement)))
    .toBe(true);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("team portraits hold between steps and pause while hovered", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/about", { waitUntil: "domcontentloaded" });
  const strip = page.getByTestId("team-marquee");
  await strip.scrollIntoViewIfNeeded();
  await expect(strip.getByRole("button", { name: "Next team member" })).toBeVisible();
  const cards = strip.locator('button[aria-haspopup="dialog"]');
  const position = () => cards.first().evaluate(el => Math.round(el.getBoundingClientRect().x));
  await strip.hover();
  const held = await position();
  // Hold longer than one full advance, then sample the next reading interval.
  await page.waitForTimeout(2400);
  expect(await position()).toBe(held);
  await page.mouse.move(0, 0);
  await page.waitForTimeout(1000);
  expect(await position()).toBe(held);
  await expect.poll(async () => Math.abs(await position() - held)).toBeGreaterThan(50);
  await expect.poll(async () =>
    Math.abs(await cards.nth(1).evaluate(el => el.getBoundingClientRect().x) - held),
  ).toBeLessThan(1);
});

test("reduced motion keeps every portrait reachable and restores focus after a profile closes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/about", { waitUntil: "domcontentloaded" });
  const strip = page.getByTestId("team-marquee");
  await strip.scrollIntoViewIfNeeded();
  expect(await strip.evaluate(el => el.getAnimations({ subtree: true })
    .some(a => a.effect?.getTiming().iterations === Infinity))).toBe(false);
  const cards = strip.locator('button[aria-haspopup="dialog"]');
  await strip.getByRole("button", { name: "Next team member" }).click();
  await expect(cards.nth(1)).toBeInViewport({ ratio: .99 });
  await strip.getByRole("button", { name: "Previous team member" }).click();
  await expect(cards.first()).toBeInViewport({ ratio: .99 });
  await cards.first().focus();
  for (const [index, card] of (await cards.all()).entries()) {
    if (index > 0) await page.keyboard.press("Tab");
    await expect(card).toBeFocused();
    await expect(card).toBeInViewport({ ratio: .99 });
  }
  const opener = cards.last();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  for (const key of ["Shift+Tab", "Tab", "Tab", "Tab"]) {
    await page.keyboard.press(key);
    await expect.poll(() => dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("hover highlights one game, with details also available to the keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/services/game-development");
  const gallery = page.getByRole("region", { name: /sample games/i });
  const tiles = gallery.getByRole("button");
  const first = tiles.first();
  const details = gallery.getByRole("tooltip");
  await first.scrollIntoViewIfNeeded();
  const initialWidth = await first.evaluate(el => el.getBoundingClientRect().width);
  await first.hover();
  await expect(details).toContainText(await first.getAttribute("aria-label") as string);
  await expect.poll(() => first.evaluate(el => el.getBoundingClientRect().width)).toBeGreaterThan(initialWidth);
  await expect.poll(() => tiles.last().evaluate(el => Number(getComputedStyle(el, "::after").opacity))).toBe(1);
  await page.mouse.move(0, 0);
  await expect(details).toHaveCount(0);
  await page.keyboard.press("Tab");
  await first.focus();
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Tab");
  await expect(tiles.nth(1)).toBeFocused();
  await expect(details).toContainText(await tiles.nth(1).getAttribute("aria-label") as string);
  await page.keyboard.press("Escape");
  await expect(details).toHaveCount(0);
  await expect(tiles.nth(1)).toBeFocused();
});

test.describe("service examples on a narrow phone", () => {
  test.use({ viewport: { width: 320, height: 760 }, hasTouch: true });
  test("capabilities scroll independently and tapping reveals a still example", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/services/community-events");
    const row = page.getByRole("list", { name: "Capabilities" });
    await row.getByRole("listitem").last().scrollIntoViewIfNeeded();
    await expect(row.getByRole("listitem").last()).toBeInViewport();
    const gallery = page.getByRole("region", { name: /sample games/i });
    const tiles = gallery.getByRole("button");
    const details = gallery.getByRole("tooltip");
    for (const tile of [tiles.first(), tiles.last()]) {
      await tile.tap();
      await expect(tile).toHaveCSS("transform", "none");
      await expect(details).toContainText(await tile.getAttribute("aria-label") as string);
      await expect(details).toBeInViewport({ ratio: .99 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
    await gallery.getByRole("heading").tap();
    await expect(details).toHaveCount(0);
  });
});

test("contact questions open and close and the footer returns to main content", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("link", { name: "FAQ", exact: true }).click();
  await expect(page).toHaveURL(/\/contact#faq$/);
  const questions = page.locator("#faq button[aria-expanded]");
  await expect(questions.first()).toBeVisible();
  for (const question of await questions.all()) {
    if (await question.getAttribute("aria-expanded") === "true") {
      await question.click();
      await expect(question).toHaveAttribute("aria-expanded", "false");
    }
    await question.click();
    await expect(question).toHaveAttribute("aria-expanded", "true");
    await question.click();
    await expect(question).toHaveAttribute("aria-expanded", "false");
  }
  await page.getByRole("button", { name: "Back to top" }).click();
  await expect(page.locator("main")).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("the garden is still and both rows stay readable with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Pause animations" })).toHaveCount(0);
  await expect(page.locator("#home-hero video")).toHaveCount(0);
  await expect(page.locator(".sb-route path").first()).toHaveCSS("animation-name", "none");
  await expect(page.locator("#games article")).toHaveCount(3);
  await expect(page.locator("#games .game-preview img")).toHaveCount(3);
  const projects = page.locator('#home-projects a[href^="/portfolio/"]');
  await expect(projects.first()).toBeVisible();
  for (const project of await projects.all()) {
    await expect(project).toHaveAccessibleName(/View project.+(Flappy Awie|VOCABU)/);
  }
  const logos = page.getByTestId("logo-marquee").getByRole("list");
  await logos.scrollIntoViewIfNeeded();
  await expect(page.getByTestId("logo-marquee").locator("ul[aria-hidden]")).toBeHidden();
  const partners = logos.getByRole("listitem");
  if (await partners.count() === 5) {
    await expect.poll(() => partners.evaluateAll(items =>
      new Set(items.map(item => item.getBoundingClientRect().top)).size,
    )).toBe(2);
  }
  for (const row of [logos, page.getByTestId("recognition-grid")]) {
    await expect(row).toHaveCSS("flex-wrap", "wrap");
    await expect(row.locator("li").first()).toHaveCSS("animation-name", "none");
    expect(await row.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("the hero keeps its mascot and petals and the rest of the page stays clear", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const hero = page.locator("#home-hero");
  await expect(hero.getByRole("heading", { name: /Games with\s*heart/i })).toBeVisible();
  await expect(hero.locator("em")).toHaveCSS("font-family", /handwriting/i);
  await expect(hero.locator("i")).toHaveCount(10);
  await expect(page.locator("main i[style*='animation-delay']")).toHaveCount(10);
  await expect(page.locator("footer .footer-sky i")).toHaveCount(4);
  await expect(page.locator(".footer-ribbon")).toHaveCount(0);
  const kami = hero.getByRole("button", { name: "Say hi to Kami-chan" });
  await kami.focus();
  await page.keyboard.press("Enter");
  await expect(hero.getByText("Let’s play!").first()).toBeVisible();
  await expect(page.locator(".sb-route path").first()).toHaveCSS("animation-name", "sb-stitches");
  await hero.getByRole("link", { name: "Our services" }).click();
  await expect(page).toHaveURL(/\/services$/);
  await expect(page.locator(".garden-breeze i")).toHaveCount(0);
});

test("the compact phone header and handwritten headings fit without scrolling sideways", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const route of ["/", "/games", "/services", "/portfolio", "/contact", "/about", "/blog"]) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("main h1 .hand")).toBeVisible();
    await expect(page.getByRole("button", { name: /pause|resume/i })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBe(320);
  }
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
});

test("home presents the studio's collaboration, original and commission in order", async ({ page }) => {
  await page.goto("/?variant=B");
  await expect(page.getByRole("combobox")).toHaveCount(0);
  await expect(page.locator("#games")).not.toContainText(/Chapter \d/i);
  const chapters = page.locator("#games article");
  await expect(chapters.locator("h3")).toHaveText(["Chainy", /VOCABU/, "Flappy Awie"]);
  await expect(chapters.nth(0).getByRole("link", { name: "Cryptita Plays" })).toHaveAttribute("href", "https://cryptitaplays.com/");
  await expect(chapters.nth(1)).toContainText("Kamiyon Studio original");
  await expect(chapters.nth(2)).toContainText("Client project");
  await expect(page.locator("#home-recognition h2")).toHaveText("Awards & recognition.");
  await expect(page.locator("#home-recognition li").first()).toBeVisible();
  await page.getByRole("link", { name: "See all games" }).click();
  await expect(page).toHaveURL(/\/games$/);
  await expect(page.getByRole("main")).not.toContainText(/Flappy Awie|Chapter \d/i);
});

test("game covers cycle through two more frames and pause for a closer look", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const cover = page.getByRole("link", { name: "View project: Chainy" });
  await cover.scrollIntoViewIfNeeded();
  const frames = cover.locator("img");
  await expect(frames).toHaveCount(3);
  await expect(frames.first()).toHaveAttribute("src", /\/assets\/game-previews\/chainy\.webp$/);
  await expect.poll(() => frames.evaluateAll(images =>
    images.every(img => (img as HTMLImageElement).naturalWidth > 0),
  )).toBe(true);
  const crop = await frames.first().evaluate((img: HTMLImageElement) =>
    Math.abs(img.clientWidth / img.clientHeight - img.naturalWidth / img.naturalHeight),
  );
  expect(crop).toBeLessThan(0.02);
  await expect(frames.nth(1)).toHaveCSS("animation-play-state", "running");
  await cover.hover();
  await expect(frames.nth(1)).toHaveCSS("animation-play-state", "paused");
  await page.mouse.move(0, 0);
  await cover.focus();
  await expect(frames.nth(2)).toHaveCSS("animation-play-state", "paused");
  for (const [time, middle, last] of [[6000, "1", "0"], [12000, "0", "1"], [15000, "0", "0"]] as const) {
    await frames.evaluateAll((images, ms) => {
      for (const image of images) {
        for (const animation of image.getAnimations()) animation.currentTime = ms;
      }
    }, time);
    await expect(frames.nth(1)).toHaveCSS("opacity", middle);
    await expect(frames.nth(2)).toHaveCSS("opacity", last);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(frames).toHaveCount(1);
});

test("partners precede games and both scrolling rows pause on focus", async ({ page }) => {
  await page.goto("/");
  const services = page.locator('#home-services a[href^="/services/"]');
  await expect(services).toHaveCount(5);
  for (const link of await services.all()) {
    await expect(link).toBeVisible();
    await expect(link).toHaveAccessibleName(/\S/);
  }
  await expect(page.getByRole("button", { name: /pause|resume/i })).toHaveCount(0);
  await expect(page.locator("#home-hero + #home-partners + #home-projects")).toHaveCount(1);
  await expect(page.locator("#home-projects ~ #home-services ~ #home-recognition")).toHaveCount(1);
  const partners = page.locator("#home-partners");
  const awards = page.locator("#home-recognition");
  for (const [row, item, animation] of [
    [partners, partners.getByRole("list"), "logo-scroll"],
    [awards, awards.getByRole("listitem").first(), "studio-scroll"],
  ] as const) {
    if (await row.getByRole("listitem").count() < 4) {
      await expect(item).toHaveCSS("animation-name", "none");
      continue;
    }
    await expect(item).toHaveCSS("animation-name", animation);
    await row.focus();
    await expect(item).toHaveCSS("animation-play-state", "paused");
  }
});

test("partner gaps stay compact and even across the scrolling loop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const viewport = page.getByTestId("logo-marquee");
  await viewport.hover();
  const logos = viewport.getByRole("list");
  await expect(logos).toHaveCSS("animation-play-state", "paused");
  await expect(viewport.locator("ul[aria-hidden]")).toHaveCSS("animation-play-state", "paused");
  const gaps = await viewport.locator("li").evaluateAll(items => {
    const boxes = items.map(item => {
      const { left, right } = item.getBoundingClientRect();
      const { marginLeft, marginRight } = getComputedStyle(item);
      return { left: left - parseFloat(marginLeft), right: right + parseFloat(marginRight) };
    });
    return boxes.slice(1).map((box, i) => box.left - boxes[i].right);
  });
  for (const gap of gaps) expect(gap).toBeCloseTo(1440 * 0.04, 0);
});
