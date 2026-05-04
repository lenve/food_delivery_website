import { test, expect } from "../fixtures";
import { getMerchantIdByName, getDishWithoutSpecs } from "../helpers/api";

const BASE_URL = "http://localhost:3001";

/** 直接调用 API 下单，返回 orderId 和 token */
async function placeTestOrder(
  restaurantId: number,
  items: { menuItemId: number; itemName: string; unitPrice: number; quantity: number }[]
): Promise<{ orderId: number; token: string }> {
  const res = await fetch(`${BASE_URL}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      restaurantId,
      items,
      contactName: "测试用户",
      contactPhone: "13800138000",
      deliveryAddress: "北京市朝阳区测试路1号",
    }),
  });
  const json = await res.json() as { success: true; data: { orderId: number; token: string } };
  return json.data;
}

test.describe("订单下单流程", () => {
  test("购物车抽屉中显示「去结算」按钮", async ({ page }) => {
    const merchantId = await getMerchantIdByName("冠军汉堡");
    const dish = await getDishWithoutSpecs(merchantId);

    // 加一道菜到购物车
    await page.goto(`/dish/${dish.id}`);
    await page.locator('[data-testid="add-to-cart-btn"]').click();

    // 打开购物车抽屉
    await page.locator('[data-testid="cart-bar"]').click();
    const checkoutBtn = page.locator('[data-testid="checkout-btn"]');
    await expect(checkoutBtn).toBeVisible();
    await expect(checkoutBtn).toHaveText("去结算");
  });

  test("点击「去结算」弹出结算表单", async ({ page }) => {
    const merchantId = await getMerchantIdByName("冠军汉堡");
    const dish = await getDishWithoutSpecs(merchantId);

    await page.goto(`/dish/${dish.id}`);
    await page.locator('[data-testid="add-to-cart-btn"]').click();
    await page.locator('[data-testid="cart-bar"]').click();
    await page.locator('[data-testid="checkout-btn"]').click();

    // 结算弹窗出现
    await expect(page.getByText("确认订单")).toBeVisible();
    await expect(page.getByPlaceholder("请输入姓名")).toBeVisible();
    await expect(page.getByPlaceholder("请输入手机号")).toBeVisible();
    await expect(page.getByPlaceholder("请输入详细收货地址")).toBeVisible();
  });

  test("表单字段为空时不调用 API，显示错误提示", async ({ page }) => {
    const merchantId = await getMerchantIdByName("冠军汉堡");
    const dish = await getDishWithoutSpecs(merchantId);

    await page.goto(`/dish/${dish.id}`);
    await page.locator('[data-testid="add-to-cart-btn"]').click();
    await page.locator('[data-testid="cart-bar"]').click();
    await page.locator('[data-testid="checkout-btn"]').click();

    // 不填写任何字段，直接提交
    await page.getByRole("button", { name: "确认下单" }).click();

    // 显示错误提示，URL 不变
    await expect(page.getByText("请填写所有必填项")).toBeVisible();
    await expect(page).not.toHaveURL(/\/order\//);
  });

  test("填写完整表单后下单成功，跳转到订单详情页", async ({ page }) => {
    const merchantId = await getMerchantIdByName("冠军汉堡");
    const dish = await getDishWithoutSpecs(merchantId);

    await page.goto(`/dish/${dish.id}`);
    await page.locator('[data-testid="add-to-cart-btn"]').click();
    await page.locator('[data-testid="cart-bar"]').click();
    await page.locator('[data-testid="checkout-btn"]').click();

    // 填写表单
    await page.getByPlaceholder("请输入姓名").fill("张三");
    await page.getByPlaceholder("请输入手机号").fill("13800138000");
    await page.getByPlaceholder("请输入详细收货地址").fill("北京市朝阳区测试路1号");
    await page.getByRole("button", { name: "确认下单" }).click();

    // 跳转到订单详情页
    await expect(page).toHaveURL(/\/order\/\d+/);
    await expect(page.getByRole("heading", { name: "待接单" })).toBeVisible();
  });
});

test.describe("订单详情页", () => {
  test("凭 token 查看订单详情，显示商品和状态时间线", async ({ page }) => {
    const merchantId = await getMerchantIdByName("冠军汉堡");
    const dish = await getDishWithoutSpecs(merchantId);

    const { orderId, token } = await placeTestOrder(merchantId, [
      { menuItemId: dish.id, itemName: dish.name, unitPrice: dish.price, quantity: 1 },
    ]);

    // 把 token 写入 localStorage，再访问详情页
    await page.goto("/");
    await page.evaluate(
      ({ orderId, token, restaurantName }) => {
        const existing = JSON.parse(localStorage.getItem("my_orders") ?? "[]");
        existing.unshift({ orderId, token, restaurantName, createdAt: new Date().toISOString() });
        localStorage.setItem("my_orders", JSON.stringify(existing));
      },
      { orderId, token, restaurantName: "冠军汉堡" }
    );

    await page.goto(`/order/${orderId}`);
    await expect(page.getByRole("heading", { name: "待接单" })).toBeVisible();
    await expect(page.getByText("订单进度")).toBeVisible();
    await expect(page.getByText(dish.name)).toBeVisible();
    await expect(page.getByText("张三")).not.toBeVisible(); // 未填写，不显示
  });

  test("PENDING 状态时显示取消订单按钮", async ({ page }) => {
    const merchantId = await getMerchantIdByName("冠军汉堡");
    const dish = await getDishWithoutSpecs(merchantId);
    const { orderId, token } = await placeTestOrder(merchantId, [
      { menuItemId: dish.id, itemName: dish.name, unitPrice: dish.price, quantity: 1 },
    ]);

    await page.goto("/");
    await page.evaluate(
      ({ orderId, token }) => {
        const existing = JSON.parse(localStorage.getItem("my_orders") ?? "[]");
        existing.unshift({ orderId, token, restaurantName: "冠军汉堡", createdAt: new Date().toISOString() });
        localStorage.setItem("my_orders", JSON.stringify(existing));
      },
      { orderId, token }
    );

    await page.goto(`/order/${orderId}`);
    await expect(page.getByRole("button", { name: "取消订单" })).toBeVisible();
  });

  test("顾客取消订单后状态变为已取消，取消按钮消失", async ({ page }) => {
    const merchantId = await getMerchantIdByName("冠军汉堡");
    const dish = await getDishWithoutSpecs(merchantId);
    const { orderId, token } = await placeTestOrder(merchantId, [
      { menuItemId: dish.id, itemName: dish.name, unitPrice: dish.price, quantity: 1 },
    ]);

    await page.goto("/");
    await page.evaluate(
      ({ orderId, token }) => {
        const existing = JSON.parse(localStorage.getItem("my_orders") ?? "[]");
        existing.unshift({ orderId, token, restaurantName: "冠军汉堡", createdAt: new Date().toISOString() });
        localStorage.setItem("my_orders", JSON.stringify(existing));
      },
      { orderId, token }
    );

    await page.goto(`/order/${orderId}`);
    await page.getByRole("button", { name: "取消订单" }).click();

    await expect(page.getByRole("heading", { name: "已取消" })).toBeVisible();
    await expect(page.getByRole("button", { name: "取消订单" })).not.toBeVisible();
  });
});

test.describe("管理端", () => {
  test("管理端订单列表显示订单", async ({ page }) => {
    const merchantId = await getMerchantIdByName("冠军汉堡");
    const dish = await getDishWithoutSpecs(merchantId);
    await placeTestOrder(merchantId, [
      { menuItemId: dish.id, itemName: dish.name, unitPrice: dish.price, quantity: 1 },
    ]);

    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "订单管理" })).toBeVisible();
    // 至少显示一条订单
    await expect(page.locator("a[href^='/admin/order/']").first()).toBeVisible();
  });

  test("管理端可推进订单状态：PENDING → ACCEPTED", async ({ page }) => {
    const merchantId = await getMerchantIdByName("冠军汉堡");
    const dish = await getDishWithoutSpecs(merchantId);
    const { orderId } = await placeTestOrder(merchantId, [
      { menuItemId: dish.id, itemName: dish.name, unitPrice: dish.price, quantity: 1 },
    ]);

    await page.goto(`/admin/order/${orderId}`);
    await expect(page.getByTestId("order-status-badge")).toHaveText("待接单");

    await page.getByRole("button", { name: "接单" }).click();
    await expect(page.getByTestId("order-status-badge")).toHaveText("已接单");

    // 接单按钮消失，出现配送按钮
    await expect(page.getByRole("button", { name: "接单" })).not.toBeVisible();
    await expect(page.getByRole("button", { name: "开始配送" })).toBeVisible();
  });

  test("管理端推进到已送达后不显示操作按钮", async ({ page }) => {
    const merchantId = await getMerchantIdByName("冠军汉堡");
    const dish = await getDishWithoutSpecs(merchantId);
    const { orderId } = await placeTestOrder(merchantId, [
      { menuItemId: dish.id, itemName: dish.name, unitPrice: dish.price, quantity: 1 },
    ]);

    // 通过 API 直接推进到 DELIVERED
    await fetch(`${BASE_URL}/api/admin/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "ACCEPTED" }),
    });
    await fetch(`${BASE_URL}/api/admin/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "DELIVERING" }),
    });
    await fetch(`${BASE_URL}/api/admin/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "DELIVERED" }),
    });

    await page.goto(`/admin/order/${orderId}`);
    await expect(page.getByTestId("order-status-badge")).toHaveText("已送达");
    await expect(page.getByRole("button", { name: "接单" })).not.toBeVisible();
    await expect(page.getByRole("button", { name: "开始配送" })).not.toBeVisible();
    await expect(page.getByRole("button", { name: "确认送达" })).not.toBeVisible();
  });

  test("管理端按状态筛选订单", async ({ page }) => {
    const merchantId = await getMerchantIdByName("冠军汉堡");
    const dish = await getDishWithoutSpecs(merchantId);
    await placeTestOrder(merchantId, [
      { menuItemId: dish.id, itemName: dish.name, unitPrice: dish.price, quantity: 1 },
    ]);

    await page.goto("/admin");
    // 点击"待接单"筛选
    await page.getByRole("button", { name: "待接单" }).click();
    await expect(page.locator("a[href^='/admin/order/']").first()).toBeVisible();

    // 点击"已送达"筛选（新订单不在其中，应为空或不含新订单）
    await page.getByRole("button", { name: "已送达" }).click();
    // 不报错即可，可能有空状态
    await expect(page.getByRole("heading", { name: "订单管理" })).toBeVisible();
  });
});

test.describe("我的订单页", () => {
  test("localStorage 为空时显示空状态提示", async ({ page }) => {
    await page.goto("/orders");
    // 清空 localStorage
    await page.evaluate(() => localStorage.removeItem("my_orders"));
    await page.reload();
    await expect(page.getByText("暂无订单记录")).toBeVisible();
  });

  test("下单后「我的订单」页显示该订单", async ({ page }) => {
    const merchantId = await getMerchantIdByName("冠军汉堡");
    const dish = await getDishWithoutSpecs(merchantId);
    const { orderId, token } = await placeTestOrder(merchantId, [
      { menuItemId: dish.id, itemName: dish.name, unitPrice: dish.price, quantity: 1 },
    ]);

    await page.goto("/");
    await page.evaluate(
      ({ orderId, token }) => {
        const existing = JSON.parse(localStorage.getItem("my_orders") ?? "[]");
        existing.unshift({ orderId, token, restaurantName: "冠军汉堡", createdAt: new Date().toISOString() });
        localStorage.setItem("my_orders", JSON.stringify(existing));
      },
      { orderId, token }
    );

    await page.goto("/orders");
    await expect(page.getByText("冠军汉堡")).toBeVisible();
    await expect(page.getByText(`订单号 #${orderId}`)).toBeVisible();
  });
});
