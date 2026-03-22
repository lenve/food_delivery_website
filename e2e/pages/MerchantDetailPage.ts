import { Page, Locator } from "@playwright/test";

export class MerchantDetailPage {
  readonly page: Page;
  readonly merchantName: Locator;
  readonly categoryNav: Locator;
  readonly dishCards: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.merchantName = page.locator("h1");
    // md 断点以上左侧分类导航
    this.categoryNav = page.locator("nav").filter({
      has: page.locator("button"),
    });
    this.dishCards = page.locator("a[href^='/dish/']");
    this.errorMessage = page.locator("text=请检查网络连接后重试");
  }

  async goto(merchantId: number) {
    await this.page.goto(`/merchant/${merchantId}`);
    await this.page.waitForLoadState("networkidle");
  }

  async getCategoryButtons() {
    return this.categoryNav.locator("button").all();
  }

  async clickCategory(categoryName: string) {
    await this.categoryNav.locator("button", { hasText: categoryName }).click();
  }

  async clickDishCard(index = 0) {
    await this.dishCards.nth(index).click();
    await this.page.waitForLoadState("networkidle");
  }
}
