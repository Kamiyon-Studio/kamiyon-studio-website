import { test as base } from "@playwright/test";

export { expect } from "@playwright/test";

// Keep the live popup and its visit tracking out of unrelated browser tests.
export const test = base.extend({
  page: async ({ page }, runTest) => {
    await page.route("https://kamiyon-studio.kit.com/**", (route) =>
      route.fulfill({ contentType: "application/javascript", body: "" }),
    );
    await runTest(page);
  },
});
