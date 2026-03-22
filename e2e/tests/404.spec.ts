import { test, expect } from "../fixtures";

test.describe("404 / 未知路由", () => {
  test("访问 /unknown-page 显示 404 内容", async ({ page }) => {
    await page.goto("/unknown-page");
    await expect(page.locator("text=404")).toBeVisible();
  });

  test("访问不存在的商家 /merchant/99999 显示错误提示", async ({ page }) => {
    await page.goto("/merchant/99999");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("text=请检查网络连接后重试")).toBeVisible();
  });

  test("访问不存在的菜品 /dish/99999 显示错误提示", async ({ page }) => {
    await page.goto("/dish/99999");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("text=请检查网络连接后重试")).toBeVisible();
  });
});
