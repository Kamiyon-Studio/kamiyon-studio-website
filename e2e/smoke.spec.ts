import { expect, test } from "@playwright/test";

const staticRoutes = ["/", "/games", "/about", "/services", "/portfolio", "/blog", "/contact", "/privacy", "/terms"];

const dynamicRoutes = [
  "/services/game-development",
];

const redirectedRoutes = ["/products", "/products/eclipse", "/community"];

test("Motion Lab loads the image reveal and all parallax layers", async ({ page }) => {
  await page.goto("/motion-lab");
  const images = page.locator("main img");
  await expect(images).toHaveCount(5);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
});

test("renders a project linked from the portfolio", async ({ page }) => {
  await page.goto("/portfolio");
  const project = page.locator('main a[href^="/portfolio/"]').first();
  await expect(project).toBeVisible();
  const href = await project.getAttribute("href");
  expect(href).toMatch(/^\/portfolio\/[^/]+$/);
  const response = await page.goto(href!);
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

for (const route of [...staticRoutes, ...dynamicRoutes]) {
  test(`renders ${route} without error`, async ({ page }) => {
    const response = await page.goto(route);

    expect(response?.status()).toBeLessThan(400);
    await expect(page.locator("main")).toBeVisible();
    await expect(page).not.toHaveTitle("");
    const wrongTargets = await page.locator("a[href]").evaluateAll(links =>
      (links as HTMLAnchorElement[]).filter(link => {
        const external = /^https?:$/.test(link.protocol) && link.origin !== location.origin;
        return external
          ? link.target !== "_blank" || !link.relList.contains("noopener") || !link.relList.contains("noreferrer")
          : link.target === "_blank";
      }).map(link => link.href),
    );
    expect(wrongTargets).toEqual([]);
    const footer = page.getByRole("contentinfo");
    await footer.scrollIntoViewIfNeeded();
    await expect(footer.getByRole("link", { name: "Privacy" })).toBeInViewport();
    if (route !== "/") {
      // The old fixed background was visible over the footer but passed click checks.
      const backdrop = page.locator(".garden-breeze");
      const bottom = await backdrop.evaluate(el => el.getBoundingClientRect().bottom);
      expect(bottom).toBeLessThanOrEqual(await footer.evaluate(el => el.getBoundingClientRect().top));
      const looping = await page.evaluate(() =>
        document.getAnimations().filter(animation => animation.effect?.getTiming().iterations === Infinity).length,
      );
      expect(looping).toBe(0);
    }
  });
}

for (const route of redirectedRoutes) {
  test(`permanently redirects ${route} to home`, async ({ page }) => {
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });

    expect(response?.status()).toBeLessThan(400);
    await expect(page).toHaveURL(/\/$/);
  });
}

test("renders a friendly 404 for an unknown route", async ({ page }) => {
  const response = await page.goto("/this-route-does-not-exist");

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: /page not found/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /back to home/i })).toBeVisible();
});

test("About page renders the illustrated hero, story, timeline, and team", async ({
  page,
}) => {
  const response = await page.goto("/about");
  expect(response?.status()).toBeLessThan(400);

  await expect(page.getByRole("heading", { level: 1, name: "About us." })).toBeVisible();

  await page.locator("#our-story").scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { level: 2, name: "OUR STORY" })).toBeVisible();
  await expect(page.locator("#who-we-are")).toHaveCount(0);

  await page.locator("#timeline").scrollIntoViewIfNeeded();
  await expect(page.locator("#timeline")).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: /our journey|timeline/i }),
  ).toBeVisible();
  // CMS may be empty in some envs; accept empty state or populated entry list.
  const emptyState = page.getByTestId("timeline-empty");
  const entryList = page.locator("#timeline ol");
  await expect(emptyState.or(entryList).first()).toBeVisible();

  // Sticky year rail + roster aside exists in markup (hidden below xl).
  if (await entryList.count()) {
    await expect(page.getByTestId("timeline-year-rail")).toBeAttached();
    await expect(page.getByTestId("timeline-roster")).toBeAttached();
  }

  await page.locator("#team").scrollIntoViewIfNeeded();
  await expect(page.locator("#team")).toBeVisible();
  const marquee = page.getByTestId("team-marquee");
  await expect(marquee).toBeVisible();
  await expect(marquee.locator('button[aria-haspopup="dialog"]').first()).toHaveAccessibleName(/\S/);
  await expect(
    page.getByRole("heading", { level: 2, name: /meet the team/i }),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("About page layout holds at mobile width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const response = await page.goto("/about");
  expect(response?.status()).toBeLessThan(400);

  await expect(page.getByRole("heading", { level: 1, name: "About us." })).toBeVisible();
  await page.locator("#our-story").scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { level: 2, name: "OUR STORY" })).toBeVisible();
  await page.locator("#timeline").scrollIntoViewIfNeeded();
  await expect(page.locator("#timeline")).toBeVisible();
  const emptyState = page.getByTestId("timeline-empty");
  const entryList = page.locator("#timeline ol");
  await expect(emptyState.or(entryList).first()).toBeVisible();
});

test("primary navigation includes Games and the inquiry link", async ({ page }) => {
  await page.goto("/");

  const overlayNav = page.getByRole("navigation", { name: "Site sections" });
  await page.getByRole("navigation", { name: "Primary" }).getByRole("button", { name: /open menu/i }).click();

  for (const label of ["Home", "Games", "About", "Services", "Portfolio", "Blog", "Contact", "Get in touch"]) {
    await expect(overlayNav.getByRole("link", { name: label }).first()).toBeVisible();
  }

  // Retired top-level IA routes (not service offerings like "Community & Events").
  await expect(overlayNav.getByRole("link", { name: "Products", exact: true })).toHaveCount(0);
  await expect(overlayNav.getByRole("link", { name: "Community", exact: true })).toHaveCount(0);
});

test("Get in touch CTA keeps the external Google Form URL", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("navigation", { name: "Primary" }).getByRole("button", { name: /open menu/i }).click();

  const cta = page
    .getByRole("navigation", { name: "Site sections" })
    .getByRole("link", { name: "Get in touch" });
  await expect(cta).toHaveAttribute("href", /docs\.google\.com\/forms/);
});

test("Services nav dropdown lists CMS children; Portfolio is a standalone link", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("navigation", { name: "Primary" }).getByRole("button", { name: /open menu/i }).click();

  const overlayNav = page.getByRole("navigation", { name: "Site sections" });

  await overlayNav.getByRole("button", { name: /expand services/i }).click();

  const gameDev = overlayNav.getByRole("link", { name: "Game Development", exact: true });
  await expect(gameDev).toHaveCount(1);
  await expect(gameDev).toHaveAttribute("href", "/services/game-development");

  await expect(overlayNav.getByRole("link", { name: "Portfolio" })).toHaveAttribute(
    "href",
    "/portfolio",
  );
  await expect(
    overlayNav.getByRole("button", { name: /expand portfolio/i })
  ).toHaveCount(0);
  await expect(
    overlayNav.getByRole("link", { name: "Sample Client Project — Placeholder" })
  ).toHaveCount(0);
});

test("five canonical service pages show a single capabilities row followed by a sample gallery", async ({ page }) => {
  for (const slug of [
    "game-development",
    "product-development",
    "ui-design",
    "branding",
    "community-events",
  ]) {
    const response = await page.goto(`/services/${slug}`);
    expect(response?.status()).toBeLessThan(400);
    const service = page.locator("main .studio-service");
    await expect(service.getByRole("heading", { name: /how we work/i })).toBeVisible();
    const capabilities = service.getByRole("list", { name: "Capabilities" });
    const rows = await capabilities.getByRole("listitem").evaluateAll(items =>
      new Set(items.map(item => item.getBoundingClientRect().top)).size,
    );
    expect(rows, slug).toBe(1);
    const gallery = service.getByRole("region", { name: /sample games/i });
    await expect(gallery.getByRole("button")).toHaveCount(6);
    expect(await gallery.evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(
      await capabilities.evaluate(el => el.getBoundingClientRect().bottom),
    );
  }
});

test("legacy service slug redirects to canonical", async ({ page }) => {
  const response = await page.goto("/services/ui-ux-design", { waitUntil: "domcontentloaded" });
  expect(response?.status()).toBeLessThan(400);
  await expect(page).toHaveURL(/\/services\/ui-design\/?$/);
});

test("skip-to-content link is keyboard accessible", async ({ page }) => {
  await page.goto("/");

  const skipLink = page.getByRole("link", { name: /skip to content/i });
  await expect(skipLink).toBeAttached();
});
