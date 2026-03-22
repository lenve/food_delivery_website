import { Page, Locator } from "@playwright/test";

export class DishDetailPage {
  readonly page: Page;
  readonly dishName: Locator;
  readonly categoryBadge: Locator;
  readonly specSection: Locator;
  readonly priceSummary: Locator;
  readonly totalPrice: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dishName = page.locator("h1");
    this.categoryBadge = page.locator("span.text-orange-500.bg-orange-50");
    this.specSection = page.locator("h2", { hasText: "选择规格" });
    this.priceSummary = page.locator("h3", { hasText: "价格明细" });
    // 合计价格（底部大字）
    this.totalPrice = page
      .locator(".border-t")
      .last()
      .locator("span.text-orange-500");
    this.errorMessage = page.locator("text=请检查网络连接后重试");
  }

  async goto(dishId: number) {
    await this.page.goto(`/dish/${dishId}`);
    await this.page.waitForLoadState("networkidle");
  }

  /** 获取某规格组的所有选项按钮 */
  getSpecButtons(specName: string): Locator {
    // 找到包含规格名称的段落，取其兄弟元素中的按钮
    return this.page
      .locator("p", { hasText: specName })
      .locator("+ div button");
  }

  /** 点击某规格的某选项 */
  async selectSpec(specName: string, optionName: string) {
    await this.page
      .locator("p", { hasText: specName })
      .locator("+ div")
      .locator("button", { hasText: optionName })
      .click();
  }

  /** 获取顶部大价格（含规格差价） */
  getHeaderPrice(): Locator {
    return this.page.locator("p.text-3xl.font-bold.text-orange-500");
  }

  /** 获取底部合计价格 */
  getFooterTotalPrice(): Locator {
    return this.page
      .locator("div.flex.items-center.justify-between")
      .last()
      .locator("span.text-orange-500");
  }

  /** 获取价格明细行 */
  getPriceDetailRows(): Locator {
    return this.page
      .locator("h3", { hasText: "价格明细" })
      .locator("~ div .space-y-2 > div");
  }
}
