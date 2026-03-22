import { Page, Locator } from "@playwright/test";

export class MerchantsPage {
  readonly page: Page;
  readonly heroTitle: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly clearButton: Locator;
  readonly merchantCards: Locator;
  readonly resultCount: Locator;
  readonly emptyState: Locator;
  readonly errorMessage: Locator;
  readonly retryButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heroTitle = page.locator("h1");
    this.searchInput = page.getByPlaceholder("搜索商家名称...");
    this.searchButton = page.getByRole("button", { name: "搜索" });
    this.clearButton = page.locator("button[type='button']").filter({
      has: page.locator("svg"),
    });
    this.merchantCards = page.locator("a[href^='/merchant/']");
    this.resultCount = page.locator("text=/共 \\d+ 家/");
    this.emptyState = page.locator("text=暂无商家").or(
      page.locator("text=/未找到与.+相关的商家/")
    );
    this.errorMessage = page.locator("text=请检查网络连接后重试");
    this.retryButton = page.getByRole("button", { name: "重新加载" });
  }

  async goto() {
    await this.page.goto("/");
    await this.page.waitForLoadState("networkidle");
  }

  async search(keyword: string) {
    await this.searchInput.fill(keyword);
    await this.searchButton.click();
    // 等待搜索结果区域更新：结果统计文字或空态出现
    await this.page
      .locator("text=/共 \\d+ 家/")
      .or(this.page.locator("text=暂无商家"))
      .or(this.page.locator("text=/未找到与.+相关的商家/"))
      .waitFor({ state: "visible", timeout: 10000 });
  }

  async clearSearch() {
    await this.clearButton.click();
    // 等待结果统计文字出现（说明全量列表已重新渲染）
    await this.page
      .locator("text=/共 \\d+ 家/")
      .waitFor({ state: "visible", timeout: 10000 });
  }

  async clickMerchantCard(index = 0) {
    await this.merchantCards.nth(index).click();
    await this.page.waitForLoadState("networkidle");
  }
}
