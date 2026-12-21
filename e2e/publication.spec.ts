import { expect, test } from "@playwright/test";
import { INTERIM_CONTACT_FORM_URL } from "../lib/contact/channels";

test("every published story is readable and links back to news and work", async ({ page }) => {
  await page.goto("/blog");
  const feed = page.getByRole("link", { name: /via RSS/ });
  await expect(feed).toHaveAttribute("href", "/feed.xml");
  const response = await page.request.get("/feed.xml");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/rss+xml");
  const stories = await page.locator('main a[href^="/blog/"]').evaluateAll(
    (links) => links.map((link) => link.getAttribute("href")!),
  );
  expect(stories.length).toBeGreaterThan(0);
  for (const story of stories) {
    expect((await page.goto(story))?.status()).toBe(200);
    await expect(page.locator("article h1")).toBeVisible();
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
    await expect(page.getByRole("link", { name: "Explore our projects" })).toHaveAttribute("href", "/portfolio");
    await page.getByRole("link", { name: "All studio news" }).click();
    await expect(page).toHaveURL(/\/blog$/);
  }
});

test("mobile visitors can choose a channel or open the Google Form without leaving Contact", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // Verify the actual popup destination without contacting Google or submitting anything.
  await context.route("https://docs.google.com/**", route => route.fulfill({ body: "Preview" }));
  await page.goto("/contact");
  const main = page.getByRole("main");
  await expect(main.locator("section").first()).toHaveId("methods");
  await expect(main.getByRole("heading", { level: 1, name: /ways to reach us/i })).toBeInViewport();
  await expect(main.locator("form, #form")).toHaveCount(0);
  await expect(main.getByRole("link", { name: /contact@kamiyonstudio.com/i })).toHaveAttribute("href", "mailto:contact@kamiyonstudio.com");
  await expect(main.getByRole("link", { name: /facebook/i })).toHaveAttribute("target", "_blank");
  const opened = page.waitForEvent("popup");
  await main.getByRole("link", { name: "Send a message" }).click();
  const form = await opened;
  await expect(form).toHaveURL(INTERIM_CONTACT_FORM_URL);
  await form.close();
  await expect(page).toHaveURL(/\/contact$/);
  await main.getByRole("link", { name: /contact information/ }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await page.getByRole("link", { name: "Website terms" }).click();
  await expect(page).toHaveURL(/\/terms$/);
});

test("home actions lead to published work and a usable inquiry page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Discuss a project", exact: true }).first().click();
  await expect(page.getByRole("link", { name: "Send a message" })).toHaveAttribute("href", INTERIM_CONTACT_FORM_URL);
  await page.goto("/");
  await page.getByRole("link", { name: "View our work", exact: true }).first().click();
  await expect(page).toHaveURL(/\/portfolio$/);
  await page.locator('main a[href^="/portfolio/"]').first().click();
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page).toHaveURL(/\/portfolio\/.+$/);
});

for (const width of [390, 1280]) {
  test(`players and clients can reach the correct work at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const main = page.getByRole("main");
    const link = (name: string | RegExp) => main.getByRole("link", { name });
    await expect(main.getByRole("img", { name: /Kami-chan/ })).toHaveCSS("animation-name", "none");
    await link("Explore games").click();
    await expect(page).toHaveURL(/\/games$/);
    await expect(link(/Play in browser/).first()).toHaveAttribute("href", /^https:\/\/kamiyon-studio\.itch\.io\//);
    await expect(link(/Download for Windows/)).toHaveAttribute("href", /itch\.io\/vocabu-wildlife-edition$/);
    await expect(link("Try the Android beta")).toHaveAttribute("href", "https://itschainy.vercel.app/#beta");
    await expect(link("Host a playtest")).toHaveAttribute("href", "https://itschainy.vercel.app/#host");
    await expect(link(/Flappy Awie/)).toHaveCount(0);
    await page.goto("/");
    await link("Start a project").click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(link("Send a message")).toHaveAttribute("href", INTERIM_CONTACT_FORM_URL);
    await page.goto("/services");
    await link("How we work").click();
    await expect(main.locator("#process")).toContainText("AWS Student Builder Group - UPHSL");
    await expect(link("Send a brief")).toHaveAttribute("href", INTERIM_CONTACT_FORM_URL);
    await expect(link("Send a brief")).toHaveAttribute("target", "_blank");
  });
}
