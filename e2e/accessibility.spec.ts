import { expect, test } from "@playwright/test";

test("desktop shortcuts navigate after closing the burger panel", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const dialog = page.getByRole("dialog", { name: "Site navigation" });
  await expect(dialog.getByRole("link", { name: "Get in touch" })).toBeVisible();
  await page.keyboard.press("Escape");
  const nav = page.getByRole("navigation", { name: "Primary", exact: true });
  for (const [label, path] of [["Explore games", "/games"], ["Work", "/portfolio"], ["Services", "/services"], ["Start a project", "/contact"]] as const) {
    await nav.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(path);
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

test("team details keep focus inside and restore it on Escape", async ({ page }) => {
  await page.goto("/about", { waitUntil: "domcontentloaded" });
  await page.locator("#team").scrollIntoViewIfNeeded();
  const opener = page.locator('#team button[aria-haspopup="dialog"]');
  await opener.click();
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

test("contact questions open and close and the footer returns to main content", async ({ page }) => {
  await page.goto("/contact", { waitUntil: "domcontentloaded" });
  const questions = page.locator("#faq button[aria-expanded]");
  await expect(questions.first()).toBeVisible();
  for (const question of await questions.all()) {
    if (await question.getAttribute("aria-expanded") === "true") await question.click();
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
  const projects = page.locator('#home-projects a[href^="/portfolio/"]');
  await expect(projects.first()).toBeVisible();
  for (const project of await projects.all()) {
    await expect(project).toHaveAccessibleName(/View project.+(Flappy Awie|VOCABU)/);
  }
  const logos = page.getByTestId("logo-marquee");
  await logos.scrollIntoViewIfNeeded();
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
  for (const section of ["#home-partners", "#home-recognition"]) {
    const row = page.locator(section);
    const item = row.locator(".studio-marquee > li").first();
    if (await row.locator("li").count() < 4) {
      await expect(item).toHaveCSS("animation-name", "none");
      continue;
    }
    await expect(item).toHaveCSS("animation-name", "studio-scroll");
    await row.focus();
    await expect(item).toHaveCSS("animation-play-state", "paused");
  }
});
