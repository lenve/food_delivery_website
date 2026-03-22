import { test, expect } from "../fixtures";

test.describe("商家列表页", () => {
  test.beforeEach(async ({ merchantsPage }) => {
    await merchantsPage.goto();
  });

  // --- 基础渲染 ---
  test("页面标题包含「外卖平台」", async ({ page }) => {
    await expect(page).toHaveTitle(/外卖平台/);
  });

  test("Hero 区显示「想吃什么，快速找到」", async ({ merchantsPage }) => {
    await expect(merchantsPage.heroTitle).toContainText("想吃什么");
    await expect(merchantsPage.heroTitle).toContainText("快速找到");
  });

  test("搜索框存在且可输入", async ({ merchantsPage }) => {
    await expect(merchantsPage.searchInput).toBeVisible();
    await merchantsPage.searchInput.fill("测试");
    await expect(merchantsPage.searchInput).toHaveValue("测试");
  });

  // --- 商家列表 ---
  test("初始加载显示商家卡片（≥1 张）", async ({ merchantsPage }) => {
    await expect(merchantsPage.merchantCards.first()).toBeVisible();
    const count = await merchantsPage.merchantCards.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test("显示「共 X 家」统计数字", async ({ merchantsPage }) => {
    await expect(merchantsPage.resultCount).toBeVisible();
  });

  test("商家卡片显示名称", async ({ merchantsPage }) => {
    const firstCard = merchantsPage.merchantCards.first();
    await expect(firstCard).toBeVisible();
    // 卡片内有商家名称文字
    const nameEl = firstCard.locator("h3");
    await expect(nameEl).not.toBeEmpty();
  });

  // --- 搜索功能 ---
  test("搜索「冠军汉堡」返回含「汉堡」的商家", async ({ merchantsPage }) => {
    await merchantsPage.search("冠军汉堡");
    // 显式等待第一张卡片渲染
    await merchantsPage.merchantCards.first().waitFor({ state: "visible", timeout: 10000 });
    const count = await merchantsPage.merchantCards.count();
    expect(count).toBeGreaterThanOrEqual(1);
    // 第一个结果名称含「汉堡」
    const firstName = await merchantsPage.merchantCards.first().locator("h3").textContent();
    expect(firstName).toContain("汉堡");
  });

  test("搜索后显示搜索关键词提示", async ({ merchantsPage }) => {
    await merchantsPage.search("冠军汉堡");
    // 结果区显示「搜索 "冠军汉堡" 的结果」
    await expect(merchantsPage.page.locator("text=冠军汉堡").first()).toBeVisible();
    await expect(merchantsPage.page.locator("text=的结果")).toBeVisible();
  });

  test("搜索无结果时显示空态", async ({ merchantsPage }) => {
    await merchantsPage.search("xyzxyz完全不存在的商家名称");
    await expect(merchantsPage.emptyState).toBeVisible();
  });

  test("搜索框有内容时显示清除按钮", async ({ merchantsPage }) => {
    await merchantsPage.searchInput.fill("汉堡");
    // X 按钮出现
    const xBtn = merchantsPage.page.locator("button[type='button']");
    await expect(xBtn).toBeVisible();
  });

  test("点击清除按钮重置列表", async ({ merchantsPage }) => {
    await merchantsPage.search("汉堡");
    const countAfterSearch = await merchantsPage.merchantCards.count();

    // 点击清除按钮（X 图标按钮）
    await merchantsPage.page.locator("button[type='button']").click();
    // 等待全量列表重新渲染
    await merchantsPage.merchantCards.first().waitFor({ state: "visible", timeout: 10000 });

    const countAfterClear = await merchantsPage.merchantCards.count();
    expect(countAfterClear).toBeGreaterThanOrEqual(countAfterSearch);
  });

  // --- 错误态 ---
  test("API 500 错误时显示错误提示", async ({ page, merchantsPage }) => {
    // 拦截商家列表 API，返回 500
    await page.route("**/api/merchants**", (route) => {
      route.fulfill({ status: 500, body: JSON.stringify({ success: false, error: "服务器错误" }) });
    });
    await merchantsPage.goto();
    await expect(merchantsPage.errorMessage).toBeVisible();
  });

  test("错误页「重新加载」按钮触发重试", async ({ page, merchantsPage }) => {
    let callCount = 0;
    await page.route("**/api/merchants**", (route) => {
      callCount++;
      if (callCount === 1) {
        route.fulfill({ status: 500, body: JSON.stringify({ success: false, error: "服务器错误" }) });
      } else {
        route.continue();
      }
    });
    await merchantsPage.goto();
    await expect(merchantsPage.errorMessage).toBeVisible();
    await merchantsPage.retryButton.click();
    await page.waitForLoadState("networkidle");
    // 第二次请求成功，商家卡片应出现
    await expect(merchantsPage.merchantCards.first()).toBeVisible();
  });

  // --- 导航 ---
  test("点击商家卡片跳转到 /merchant/:id", async ({ merchantsPage, page }) => {
    await merchantsPage.clickMerchantCard(0);
    await expect(page).toHaveURL(/\/merchant\/\d+/);
  });
});
