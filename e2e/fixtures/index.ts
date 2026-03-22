import { test as base } from "@playwright/test";
import { MerchantsPage } from "../pages/MerchantsPage";
import { MerchantDetailPage } from "../pages/MerchantDetailPage";
import { DishDetailPage } from "../pages/DishDetailPage";

type Fixtures = {
  merchantsPage: MerchantsPage;
  merchantDetailPage: MerchantDetailPage;
  dishDetailPage: DishDetailPage;
};

export const test = base.extend<Fixtures>({
  merchantsPage: async ({ page }, use) => {
    await use(new MerchantsPage(page));
  },
  merchantDetailPage: async ({ page }, use) => {
    await use(new MerchantDetailPage(page));
  },
  dishDetailPage: async ({ page }, use) => {
    await use(new DishDetailPage(page));
  },
});

export { expect } from "@playwright/test";
