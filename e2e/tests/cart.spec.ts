import { test, expect } from "../fixtures";
import { getMerchantIdByName, getDishIdByName, getDishWithoutSpecs } from "../helpers/api";

// ─── 测试数据 ────────────────────────────────────────────────────────────────

let MERCHANT1_ID: number;
let MERCHANT1_NAME: string;
let DISH_WITH_SPEC_ID: number;
let DISH_WITH_SPEC_PRICE: number; // 基础价 38
let DISH_NO_SPEC_ID: number;
let DISH_NO_SPEC_PRICE: number; // 基础价 35

let MERCHANT2_ID: number;
let MERCHANT2_DISH_ID: number;

test.beforeAll(async () => {
  // 商家1: 冠军汉堡
  MERCHANT1_ID = await getMerchantIdByName("冠军汉堡");
  MERCHANT1_NAME = "冠军汉堡";

  const withSpec = await getDishIdByName(MERCHANT1_ID, "冠军双层牛肉堡");
  DISH_WITH_SPEC_ID = withSpec.id;
  DISH_WITH_SPEC_PRICE = withSpec.price; // 38

  const noSpec = await getDishWithoutSpecs(MERCHANT1_ID);
  DISH_NO_SPEC_ID = noSpec.id;
  DISH_NO_SPEC_PRICE = noSpec.price; // 35

  // 商家2: 意大利披萨屋（用于跨商家测试）
  MERCHANT2_ID = await getMerchantIdByName("意大利披萨屋");
  const pizzaDish = await getDishIdByName(MERCHANT2_ID, "玛格丽特披萨");
  MERCHANT2_DISH_ID = pizzaDish.id;
});

// 每个测试前清空购物车
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.removeItem("cart"));
});

// ─── 初始状态 ─────────────────────────────────────────────────────────────────

test.describe("购物车初始状态", () => {
  test("购物车为空时 CartBar 不显示", async ({ page, cartPage }) => {
    await page.goto(`/dish/${DISH_NO_SPEC_ID}`);
    await page.waitForLoadState("networkidle");
    await expect(cartPage.cartBar).not.toBeVisible();
  });
});

// ─── 菜品详情页加购 ────────────────────────────────────────────────────────────

test.describe("菜品详情页 — 加购无规格菜品", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`/dish/${DISH_NO_SPEC_ID}`);
    await page.waitForLoadState("networkidle");
  });

  test("加入购物车后 CartBar 出现，数量为 1", async ({ cartPage }) => {
    await cartPage.clickAddToCart();
    await expect(cartPage.cartBar).toBeVisible();
    await expect(cartPage.cartCountBadge).toHaveText("1");
  });

  test("CartBar 显示正确总价", async ({ cartPage }) => {
    await cartPage.clickAddToCart();
    await expect(cartPage.cartTotalPrice).toContainText(
      `¥${DISH_NO_SPEC_PRICE.toFixed(2)}`
    );
  });

  test("重复加购同菜品，数量累加为 2", async ({ cartPage }) => {
    await cartPage.clickAddToCart();
    await cartPage.clickAddToCart();
    await expect(cartPage.cartCountBadge).toHaveText("2");
  });

  test("CartBar 显示商家名称", async ({ cartPage }) => {
    await cartPage.clickAddToCart();
    await expect(cartPage.cartBar).toContainText(MERCHANT1_NAME);
  });
});

test.describe("菜品详情页 — 加购有规格菜品", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`/dish/${DISH_WITH_SPEC_ID}`);
    await page.waitForLoadState("networkidle");
  });

  test("加购后 CartBar 数量为 1，总价为基础价", async ({ cartPage }) => {
    await cartPage.clickAddToCart();
    await expect(cartPage.cartCountBadge).toHaveText("1");
    await expect(cartPage.cartTotalPrice).toContainText(
      `¥${DISH_WITH_SPEC_PRICE.toFixed(2)}`
    );
  });

  test("CartDrawer 显示规格信息", async ({ page, cartPage }) => {
    await cartPage.clickAddToCart();
    await cartPage.openDrawer();
    // 默认规格「单点」应在 CartDrawer 中显示
    const cartItem = cartPage.getCartItems().first();
    await expect(cartItem).toContainText("单点");
  });

  test("选择加价规格后加购，价格正确（38+15=53）", async ({ page, cartPage }) => {
    // 选择套餐规格
    await page.locator("button", { hasText: "套餐（含薯条+可乐）" }).click();
    await cartPage.clickAddToCart();
    await expect(cartPage.cartTotalPrice).toContainText("¥53.00");
  });
});

// ─── CartDrawer 交互 ──────────────────────────────────────────────────────────

test.describe("CartDrawer — 数量修改", () => {
  test.beforeEach(async ({ page, cartPage }) => {
    await page.goto(`/dish/${DISH_NO_SPEC_ID}`);
    await page.waitForLoadState("networkidle");
    await cartPage.clickAddToCart();
    await cartPage.openDrawer();
  });

  test("点击「+」按钮，数量从 1 增加到 2", async ({ cartPage }) => {
    await cartPage.getIncreaseBtn(0).click();
    await expect(cartPage.getItemQuantity(0)).toHaveText("2");
  });

  test("增加数量后总价更新", async ({ cartPage }) => {
    await cartPage.getIncreaseBtn(0).click();
    await expect(cartPage.drawerTotalPrice).toContainText(
      `¥${(DISH_NO_SPEC_PRICE * 2).toFixed(2)}`
    );
  });

  test("点击「-」按钮将数量减为 0，条目自动移除", async ({ cartPage }) => {
    await cartPage.getDecreaseBtn(0).click();
    // 条目应消失
    await expect(cartPage.getCartItems()).toHaveCount(0);
    // CartDrawer 也应关闭（购物车为空）
  });

  test("CartBar 数量 badge 与 CartDrawer 同步", async ({ cartPage }) => {
    await cartPage.getIncreaseBtn(0).click();
    await cartPage.closeDrawer();
    await expect(cartPage.cartCountBadge).toHaveText("2");
  });
});

// ─── 清空购物车 ───────────────────────────────────────────────────────────────

test.describe("清空购物车", () => {
  test.beforeEach(async ({ page, cartPage }) => {
    await page.goto(`/dish/${DISH_NO_SPEC_ID}`);
    await page.waitForLoadState("networkidle");
    await cartPage.clickAddToCart();
    await cartPage.openDrawer();
  });

  test("点击「清空购物车」显示二次确认按钮", async ({ cartPage }) => {
    await cartPage.clearCartBtn.click();
    await expect(cartPage.confirmClearBtn).toBeVisible();
    await expect(cartPage.cancelClearBtn).toBeVisible();
  });

  test("确认清空后购物车为空，CartBar 消失", async ({ page, cartPage }) => {
    await cartPage.clearCartBtn.click();
    await cartPage.confirmClearBtn.click();
    await expect(cartPage.cartBar).not.toBeVisible();
  });

  test("取消清空后购物车不变", async ({ cartPage }) => {
    await cartPage.clearCartBtn.click();
    await cartPage.cancelClearBtn.click();
    await expect(cartPage.getCartItems()).toHaveCount(1);
  });
});

// ─── 跨商家加购 ───────────────────────────────────────────────────────────────

test.describe("跨商家加购", () => {
  test.beforeEach(async ({ page, cartPage }) => {
    // 先加购商家1的菜品
    await page.goto(`/dish/${DISH_NO_SPEC_ID}`);
    await page.waitForLoadState("networkidle");
    await cartPage.clickAddToCart();
  });

  test("加购其他商家菜品时弹出确认框", async ({ page }) => {
    await page.goto(`/dish/${MERCHANT2_DISH_ID}`);
    await page.waitForLoadState("networkidle");
    await page.getByTestId("add-to-cart-btn").click();
    await expect(page.getByTestId("confirm-replace-btn")).toBeVisible();
  });

  test("确认替换后购物车切换为新商家菜品", async ({ page, cartPage }) => {
    await page.goto(`/dish/${MERCHANT2_DISH_ID}`);
    await page.waitForLoadState("networkidle");
    await page.getByTestId("add-to-cart-btn").click();
    await page.getByTestId("confirm-replace-btn").click();
    // 购物车仍有 1 件（新商家）
    await expect(cartPage.cartCountBadge).toHaveText("1");
  });

  test("取消替换后购物车保持原商家菜品", async ({ page, cartPage }) => {
    await page.goto(`/dish/${MERCHANT2_DISH_ID}`);
    await page.waitForLoadState("networkidle");
    await page.getByTestId("add-to-cart-btn").click();
    await page.getByTestId("confirm-cancel-btn").click();
    // 购物车仍显示商家1
    await expect(cartPage.cartBar).toContainText(MERCHANT1_NAME);
  });
});

// ─── localStorage 持久化 ──────────────────────────────────────────────────────

test.describe("localStorage 持久化", () => {
  test("刷新页面后购物车数据恢复", async ({ page, cartPage }) => {
    await page.goto(`/dish/${DISH_NO_SPEC_ID}`);
    await page.waitForLoadState("networkidle");
    await cartPage.clickAddToCart();
    await expect(cartPage.cartCountBadge).toHaveText("1");

    // 刷新页面
    await page.reload();
    await page.waitForLoadState("networkidle");

    // CartBar 应仍显示，数量仍为 1
    await expect(cartPage.cartBar).toBeVisible();
    await expect(cartPage.cartCountBadge).toHaveText("1");
  });
});
