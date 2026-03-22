import { test, expect } from "../fixtures";
import { getMerchantIdByName, getDishIdByName, getDishWithoutSpecs } from "../helpers/api";

let DISH_WITH_SPEC_ID: number; // 冠军双层牛肉堡（套餐规格 0/+15）
let DISH_NO_SPEC_ID: number;   // 芝士培根堡（无规格）
let DISH_NO_SPEC_PRICE: number;
let DISH_NEGATIVE_ID: number;  // 黄金薯条（份量 -3/0/+5）
let MERCHANT_ID: number;

test.beforeAll(async () => {
  MERCHANT_ID = await getMerchantIdByName("冠军汉堡");
  const withSpec = await getDishIdByName(MERCHANT_ID, "冠军双层牛肉堡");
  DISH_WITH_SPEC_ID = withSpec.id;
  const noSpec = await getDishWithoutSpecs(MERCHANT_ID);
  DISH_NO_SPEC_ID = noSpec.id;
  DISH_NO_SPEC_PRICE = noSpec.price;
  const negative = await getDishIdByName(MERCHANT_ID, "黄金薯条");
  DISH_NEGATIVE_ID = negative.id;
});

test.describe("菜品详情页 — 有规格（冠军双层牛肉堡）", () => {
  test.beforeEach(async ({ dishDetailPage }) => {
    await dishDetailPage.goto(DISH_WITH_SPEC_ID);
  });

  test("显示菜品名称", async ({ dishDetailPage }) => {
    await expect(dishDetailPage.dishName).toContainText("冠军双层牛肉堡");
  });

  test("显示分类 badge", async ({ page }) => {
    await expect(page.locator("span.text-orange-500.bg-orange-50")).toBeVisible();
    await expect(page.locator("span.text-orange-500.bg-orange-50")).toContainText("招牌汉堡");
  });

  test("显示基础价格 ¥38.00", async ({ page }) => {
    // 顶部大字价格（text-3xl）
    await expect(page.locator("p.text-3xl.font-bold.text-orange-500")).toContainText("¥38.00");
  });

  test("显示「选择规格」区域", async ({ dishDetailPage }) => {
    await expect(dishDetailPage.specSection).toBeVisible();
  });

  test("默认选中第一个规格选项（单点）", async ({ page }) => {
    const singleBtn = page.locator("button", { hasText: "单点" });
    await expect(singleBtn).toHaveClass(/border-orange-500/);
  });

  test("点击加价规格后价格更新为 38+15=53", async ({ dishDetailPage }) => {
    await dishDetailPage.selectSpec("套餐", "套餐（含薯条+可乐）");
    await expect(dishDetailPage.getHeaderPrice()).toContainText("¥53.00");
  });

  test("切换回单点后价格恢复为 38", async ({ dishDetailPage }) => {
    await dishDetailPage.selectSpec("套餐", "套餐（含薯条+可乐）");
    await dishDetailPage.selectSpec("套餐", "单点");
    await expect(dishDetailPage.getHeaderPrice()).toContainText("¥38.00");
  });

  test("选中加价规格后底部合计也更新", async ({ dishDetailPage }) => {
    await dishDetailPage.selectSpec("套餐", "套餐（含薯条+可乐）");
    await expect(dishDetailPage.getFooterTotalPrice()).toContainText("¥53.00");
  });

  test("价格明细区可见", async ({ dishDetailPage }) => {
    await expect(dishDetailPage.priceSummary).toBeVisible();
  });

  test("价格明细中显示基础价格 ¥38.00", async ({ page }) => {
    await expect(page.locator("text=基础价格")).toBeVisible();
    // 明细行中的价格值（font-medium text-slate-800）
    await expect(page.locator("span.font-medium.text-slate-800", { hasText: "¥38.00" })).toBeVisible();
  });

  test("规格差价为 0 时显示「—」", async ({ page }) => {
    await expect(page.locator("text=—")).toBeVisible();
  });

  test("菜品描述可见", async ({ page }) => {
    await expect(page.locator("text=双层纯牛肉饼")).toBeVisible();
  });
});

test.describe("菜品详情页 — 无规格（芝士培根堡）", () => {
  test.beforeEach(async ({ dishDetailPage }) => {
    await dishDetailPage.goto(DISH_NO_SPEC_ID);
  });

  test("显示菜品名称", async ({ dishDetailPage }) => {
    await expect(dishDetailPage.dishName).toContainText("芝士培根堡");
  });

  test("不显示「选择规格」区域", async ({ dishDetailPage }) => {
    await expect(dishDetailPage.specSection).not.toBeVisible();
  });

  test("不显示「选择规格」标题", async ({ page }) => {
    await expect(page.locator("h2", { hasText: "选择规格" })).not.toBeVisible();
  });

  test("基础价格显示正确", async ({ dishDetailPage, page }) => {
    const priceStr = `¥${DISH_NO_SPEC_PRICE.toFixed(2)}`;
    await expect(page.locator(`text=${priceStr}`).first()).toBeVisible();
  });
});

test.describe("菜品详情页 — 负 delta 规格（黄金薯条）", () => {
  test.beforeEach(async ({ dishDetailPage }) => {
    await dishDetailPage.goto(DISH_NEGATIVE_ID);
  });

  test("显示菜品名称", async ({ dishDetailPage }) => {
    await expect(dishDetailPage.dishName).toContainText("黄金薯条");
  });

  test("默认选中「小份」(-3)，价格为 15-3=12", async ({ dishDetailPage }) => {
    await expect(dishDetailPage.getHeaderPrice()).toContainText("¥12.00");
  });

  test("选中「中份」(±0) 后价格为 15", async ({ dishDetailPage }) => {
    await dishDetailPage.selectSpec("份量", "中份");
    await expect(dishDetailPage.getHeaderPrice()).toContainText("¥15.00");
  });

  test("选中「大份」(+5) 后价格为 20", async ({ dishDetailPage }) => {
    await dishDetailPage.selectSpec("份量", "大份");
    await expect(dishDetailPage.getHeaderPrice()).toContainText("¥20.00");
  });

  test("负 delta 在价格明细中显示绿色（emerald）", async ({ page }) => {
    await expect(page.locator(".text-emerald-500")).toBeVisible();
  });
});
