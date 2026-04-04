import { Page, Locator } from "@playwright/test";

export class CartPage {
  readonly page: Page;

  // CartBar
  readonly cartBar: Locator;
  readonly cartCountBadge: Locator;
  readonly cartTotalPrice: Locator;

  // CartDrawer
  readonly cartDrawer: Locator;
  readonly closeDrawerBtn: Locator;
  readonly drawerTotalPrice: Locator;
  readonly clearCartBtn: Locator;
  readonly cancelClearBtn: Locator;
  readonly confirmClearBtn: Locator;

  // DishDetailPage buttons
  readonly addToCartBtn: Locator;
  readonly confirmReplaceBtn: Locator;
  readonly cancelReplaceBtn: Locator;

  constructor(page: Page) {
    this.page = page;

    this.cartBar = page.getByTestId("cart-bar");
    this.cartCountBadge = page.getByTestId("cart-count-badge");
    this.cartTotalPrice = page.getByTestId("cart-total-price");

    this.cartDrawer = page.getByTestId("cart-drawer");
    this.closeDrawerBtn = page.getByTestId("close-drawer-btn");
    this.drawerTotalPrice = page.getByTestId("drawer-total-price");
    this.clearCartBtn = page.getByTestId("clear-cart-btn");
    this.cancelClearBtn = page.getByTestId("cancel-clear-btn");
    this.confirmClearBtn = page.getByTestId("confirm-clear-btn");

    this.addToCartBtn = page.getByTestId("add-to-cart-btn");
    this.confirmReplaceBtn = page.getByTestId("confirm-replace-btn");
    this.cancelReplaceBtn = page.getByTestId("confirm-cancel-btn");
  }

  /** 打开购物车抽屉 */
  async openDrawer() {
    await this.cartBar.click();
    await this.cartDrawer.waitFor({ state: "visible" });
  }

  /** 关闭购物车抽屉 */
  async closeDrawer() {
    await this.closeDrawerBtn.click();
    await this.cartDrawer.waitFor({ state: "hidden" });
  }

  /** 获取所有购物车条目 */
  getCartItems(): Locator {
    return this.page.getByTestId("cart-item");
  }

  /** 获取第 n 个条目的数量 */
  getItemQuantity(index = 0): Locator {
    return this.getCartItems().nth(index).getByTestId("item-quantity");
  }

  /** 获取第 n 个条目的增加按钮 */
  getIncreaseBtn(index = 0): Locator {
    return this.getCartItems().nth(index).getByTestId("increase-qty-btn");
  }

  /** 获取第 n 个条目的减少按钮 */
  getDecreaseBtn(index = 0): Locator {
    return this.getCartItems().nth(index).getByTestId("decrease-qty-btn");
  }

  /** 点击「加入购物车」按钮（菜品详情页） */
  async clickAddToCart() {
    await this.addToCartBtn.click();
  }

  /** 清空 localStorage 中的购物车数据 */
  async clearLocalStorageCart() {
    await this.page.evaluate(() => localStorage.removeItem("cart"));
  }
}
