// Book 10.7: automated accessibility test. Copy once per page and change the route.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const ROUTES = ["/"]; // add every new page here
for (const route of ROUTES) {
  test(`@REQ-001-05 ${route} has no WCAG 2.2 AA violations`, async ({ page }) => {
    await page.goto(route);
    await page.locator("main").first().waitFor(); // single-page sites draw after the load event
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    expect(results.violations).toEqual([]);
  });
  test(`${route} can be used with the keyboard`, async ({ page }) => {
    await page.goto(route);
    await page.locator("main").first().waitFor();
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toBeVisible();
  });
}
