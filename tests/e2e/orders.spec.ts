// Written by test-engineer from specs/001-online-ordering/spec.md. One test per scenario, tagged with its requirement id.
import { test, expect } from "@playwright/test";

async function addFirstProductAndOpenCart(page) {
  await page.goto("/");
  await page.locator('a[data-nav="shop"], nav a[href="#shop"]').first().click();
  await page.locator("[data-add]").first().click();
  await page.locator('a[data-nav="cart"]').click();
}

test("@REQ-001-01 customer places an order and sees its number", async ({ page }) => {
  await addFirstProductAndOpenCart(page);
  await page.locator("#on").fill("Sara");
  await page.locator("#op").fill("09121234567");
  await page.locator("#pay").click();
  await expect(page.locator("#paymsg")).toContainText("ثبت شد");
});

test("@REQ-001-02 empty cart is rejected with an error", async ({ page }) => {
  await page.goto("/");
  await page.locator('a[data-nav="cart"]').click();
  await page.locator("#on").fill("Sara");
  await page.locator("#op").fill("09121234567");
  await page.locator("#pay").click();
  await expect(page.locator("#paymsg")).toContainText("سبد خالی");
  await expect(page.locator("#paymsg")).not.toContainText("ثبت شد");
});

test("@REQ-001-03 invalid phone number is rejected with an error", async ({ page }) => {
  await addFirstProductAndOpenCart(page);
  await page.locator("#on").fill("Sara");
  await page.locator("#op").fill("abc");
  await page.locator("#pay").click();
  await expect(page.locator("#paymsg")).toContainText("شماره");
  await expect(page.locator("#paymsg")).not.toContainText("ثبت شد");
});

test("@REQ-001-04 visitor without login is denied the order list", async ({ page, request }) => {
  const admin = await page.goto("/admin");
  expect([401, 403]).toContain(admin!.status());
  const api = await request.get("/api/admin/data");
  expect([401, 403]).toContain(api.status());
});
