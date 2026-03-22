import { test, expect } from "../fixtures";
import { getMerchantIdByName } from "../helpers/api";

let MERCHANT_ID: number;
const MERCHANT_NAME = "冠军汉堡";

test.beforeAll(async () => {
  MERCHANT_ID = await getMerchantIdByName(MERCHANT_NAME);
});

test.describe("商家详情页", () => {
  test.beforeEach(async ({ merchantDetailPage }) => {
    await merchantDetailPage.goto(MERCHANT_ID);
  });

  // --- 商家基础信息 ---
  test("显示商家名称", async ({ merchantDetailPage }) => {
    await expect(merchantDetailPage.merchantName).toContainText(MERCHANT_NAME);
  });

  test("显示商家评分数字", async ({ page }) => {
    await expect(page.locator("text=4.8")).toBeVisible();
  });

  test("显示配送时间", async ({ page }) => {
    await expect(page.locator("text=/\\d+ 分钟送达/")).toBeVisible();
  });

  test("显示起送价", async ({ page }) => {
    await expect(page.locator("text=/¥\\d+ 起送/")).toBeVisible();
  });

  test("显示商家地址", async ({ page }) => {
    await expect(page.locator("text=朝阳区建国路88号")).toBeVisible();
  });

  test("显示商家电话", async ({ page }) => {
    await expect(page.locator("text=010-12345678")).toBeVisible();
  });

  test("显示营业时间", async ({ page }) => {
    await expect(page.locator("text=10:00-22:00")).toBeVisible();
  });

  // --- 分类导航（md 断点以上） ---
  test("左侧分类导航可见", async ({ merchantDetailPage }) => {
    await expect(merchantDetailPage.categoryNav).toBeVisible();
  });

  test("分类导航包含「招牌汉堡」", async ({ page }) => {
    await expect(page.locator("nav button", { hasText: "招牌汉堡" })).toBeVisible();
  });

  test("点击分类导航按钮后高亮（橙色样式）", async ({ page }) => {
    const btn = page.locator("nav button", { hasText: "小食" });
    await btn.click();
    await expect(btn).toHaveClass(/text-orange-600/);
  });

  test("点击分类后页面显示对应分类区域", async ({ merchantDetailPage, page }) => {
    await merchantDetailPage.clickCategory("小食");
    await expect(page.locator("[id='category-小食']")).toBeVisible();
  });

  // --- 菜品列表 ---
  test("菜品列表显示（≥1 道菜）", async ({ merchantDetailPage }) => {
    const count = await merchantDetailPage.dishCards.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test("点击菜品跳转到 /dish/:id", async ({ merchantDetailPage, page }) => {
    await merchantDetailPage.clickDishCard(0);
    await expect(page).toHaveURL(/\/dish\/\d+/);
  });

  // --- 错误态 ---
  test("访问不存在的商家 ID 显示错误提示", async ({ merchantDetailPage }) => {
    await merchantDetailPage.goto(99999);
    await expect(merchantDetailPage.errorMessage).toBeVisible();
  });
});
