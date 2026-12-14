import { expect, test } from "@playwright/test";

test("desktop shortcuts navigate after closing the burger panel", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const dialog = page.getByRole("dialog", { name: "Site navigation" });
  await expect(dialog.getByRole("link", { name: "Get in touch" })).toBeVisible();
  await page.keyboard.press("Escape");
  const nav = page.getByRole("navigation", { name: "Primary", exact: true });
  for (const [label, path] of [["Work", "/portfolio"], ["Services", "/services"], ["Contact", "/contact"]] as const) {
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

test("reduced motion does not request hero video and keeps inquiry links usable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const videoRequests: string[] = [];
  page.on("request", (request) => {
    if (/\.(mp4|webm)(\?|$)/.test(request.url()))
      videoRequests.push(request.url());
  });
  await page.goto("/");
  await expect(page.locator("#home-hero video")).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "View our work", exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Discuss a project" }),
  ).toBeVisible();
  expect(videoRequests).toEqual([]);
  const projects = page.locator('#home-projects a[href^="/portfolio/"]');
  await expect(projects.first()).toBeVisible();
  for (const project of await projects.all()) {
    await expect(project).toHaveAccessibleName(/View case study/);
  }
  const logos = page.getByTestId("logo-marquee");
  await logos.scrollIntoViewIfNeeded();
  await expect(logos).toHaveClass(/flex-wrap/);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("the film scrolls with the page and respects pause", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const hero = page.locator("#home-hero");
  await expect(hero.getByRole("heading", { name: /Kamiyon Studio/i })).toBeVisible();
  const video = hero.locator("video");
  await expect(video).toHaveJSProperty("muted", true);
  await hero.getByRole("button", { name: "Pause background video" }).click();
  await expect(video).toHaveJSProperty("paused", true);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect.poll(() => video.evaluate(el => Math.abs(el.getBoundingClientRect().top + window.scrollY))).toBeLessThan(2);
  await page.locator("#home-projects").scrollIntoViewIfNeeded();
  await hero.scrollIntoViewIfNeeded();
  await expect(hero.getByRole("button", { name: "Resume background video" })).toBeVisible();
  await expect(video).toHaveJSProperty("paused", true);
});

test("unavailable film leaves the title and studio link usable", async ({ page }) => {
  await page.route("**/homepage.mp4", route => route.abort());
  await Promise.all([page.waitForRequest("**/homepage.mp4"), page.goto("/")]);
  await expect(page.locator("#home-hero video")).toHaveCount(0);
  await page.getByRole("link", { name: "Explore the studio" }).click();
  await expect(page.locator("#studio")).toBeInViewport();
});

test("services are directly accessible and partner animation can stay paused", async ({ page }) => {
  await page.goto("/");
  const services = page.locator('#home-services a[href^="/services/"]');
  await expect(services).toHaveCount(5);
  for (const link of await services.all()) {
    await expect(link).toBeVisible();
    await expect(link).toHaveAccessibleName(/\S/);
  }
  await page.getByRole("button", { name: "Pause partner logos" }).click();
  await expect(page.getByRole("button", { name: "Resume partner logos" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-testid="logo-marquee"] .animate-marquee-horizontal')).toHaveCSS("animation-play-state", "paused");
});
