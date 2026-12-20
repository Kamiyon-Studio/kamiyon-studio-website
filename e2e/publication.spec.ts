import { expect, test } from "@playwright/test";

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

test("a mobile inquiry validates, keeps failed input, retries once and clears on success", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const ids: string[] = [];
  await page.route("**/api/contact", async (route) => {
    ids.push(route.request().postDataJSON().submissionId);
    if (ids.length === 1) {
      await route.fulfill({ status: 503, json: { success: false, error: "Unavailable" } });
    } else {
      await route.fulfill({ status: 200, json: { success: true, data: { sent: true } } });
    }
  });
  await page.goto("/contact");
  const form = page.locator("form");
  const submit = form.getByRole("button", { name: "Send message" });
  await submit.click();
  await expect(form.getByLabel("Name", { exact: true })).toBeFocused();
  expect(ids).toHaveLength(0);
  await form.getByLabel("Name", { exact: true }).fill("Test visitor");
  await form.getByLabel("Email", { exact: true }).fill("test@example.com");
  const message = form.getByLabel("Message", { exact: true });
  await message.fill("I have a project inquiry.");
  await submit.click();
  await expect(form.getByRole("status")).toContainText("confirm delivery");
  await expect(message).toHaveValue("I have a project inquiry.");
  await expect(form.getByRole("link", { name: "email us" })).toHaveAttribute("href", "mailto:contact@kamiyonstudio.com");
  await submit.click();
  await expect(form.getByRole("status")).toContainText("on its way");
  await expect(message).toHaveValue("");
  expect(ids).toHaveLength(2);
  expect(ids[0]).toBeTruthy();
  expect(ids[1]).toBe(ids[0]);
  await form.getByRole("link", { name: /contact information/ }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await page.getByRole("link", { name: "Website terms" }).click();
  await expect(page).toHaveURL(/\/terms$/);
});

test("home actions lead to published work and a usable inquiry page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Discuss a project", exact: true }).first().click();
  await expect(page.getByLabel("Message", { exact: true })).toBeVisible();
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
    await expect(main.getByLabel("Message", { exact: true })).toBeVisible();
    await page.goto("/services");
    await link("How we work").click();
    await expect(main.locator("#process")).toContainText("AWS Student Builder Group - UPHSL");
    await link("Send a brief").click();
    await expect(main.getByLabel("Message", { exact: true })).toBeVisible();
  });
}
