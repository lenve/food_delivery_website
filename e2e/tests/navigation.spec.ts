import { test, expect } from "../fixtures";

test.describe("完整用户流程", () => {
  test("首页 → 商家详情 → 菜品详情 → 规格选择 → 价格正确", async ({
    merchantsPage,
    page,
  }) => {
    // 1. 从首页出发
    await merchantsPage.goto();
    await expect(merchantsPage.merchantCards.first()).toBeVisible();

    // 2. 搜索「冠军汉堡」并点击第一个结果
    await merchantsPage.search("冠军汉堡");
    await merchantsPage.clickMerchantCard(0);
    await expect(page).toHaveURL(/\/merchant\/\d+/);

    // 3. 确认在商家详情页
    await expect(page.locator("h1")).toContainText("冠军汉堡");

    // 4. 点击第一道菜「冠军双层牛肉堡」
    const dishCard = page.locator("a[href^='/dish/']", {
      hasText: "冠军双层牛肉堡",
    });
    await dishCard.click();
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/\/dish\/\d+/);

    // 5. 确认在菜品详情页，规格区域可见
    await expect(page.locator("h1")).toContainText("冠军双层牛肉堡");
    await expect(page.locator("h2", { hasText: "选择规格" })).toBeVisible();

    // 6. 选择「套餐（含薯条+可乐）」(+15)
    await page
      .locator("p", { hasText: "套餐" })
      .locator("+ div")
      .locator("button", { hasText: "套餐（含薯条+可乐）" })
      .click();

    // 7. 价格应为 38+15=53
    const headerPrice = page.locator("p.text-3xl.font-bold.text-orange-500");
    await expect(headerPrice).toContainText("¥53.00");
  });

  test("非首页时 Layout 显示「外卖平台」Logo 链接可返回首页", async ({
    merchantDetailPage,
    page,
  }) => {
    await merchantDetailPage.goto(1);
    await page.waitForLoadState("domcontentloaded");
    // Logo 链接始终存在，点击可返回首页
    const logoLink = page.getByRole("link", { name: "外卖平台" });
    await expect(logoLink).toBeVisible();
    await logoLink.click();
    await expect(page).toHaveURL("/");
  });

  test("首页时 Layout 不显示「返回首页」链接", async ({ merchantsPage, page }) => {
    await merchantsPage.goto();
    await expect(page.getByRole("link", { name: "返回首页" })).not.toBeVisible();
  });
});
