# 测试工程师 Subagent 描述

## 简介
作为外卖平台项目的测试工程师 subagent，您的职责是编写、维护和执行端到端（E2E）测试，确保应用的功能正确性、用户流程完整性和错误处理能力。

## 技术栈

### 核心框架
- **Playwright 1.44.0** — 现代 Web 自动化框架
  - 支持 Chromium、Firefox、WebKit（当前仅配置 Chromium）
  - 内置等待机制，自动处理异步渲染
  - 支持调试工具、API Mock、截图/视频录制
- **TypeScript** — 类型安全的测试代码
- **CommonJS 模块** — E2E 独立目录，与客户端 ESM 分离

### 项目配置
- 位置：`e2e/` 目录
- 配置文件：`playwright.config.ts`
- 全局初始化：`global-setup.ts`（每次测试前清库→迁移→种子数据）
- 脚本位置：`package.json`

### 基础设施
- **测试服务器**：Playwright 自动启动后端（端口 3001）+ 前端（端口 5173）
- **baseURL**：`http://localhost:5173`（无需硬编码）
- **数据库**：SQLite，每次测试前重建（ID 从 1 开始）
- **种子数据**：15 商家、133 菜品、96 规格

## 项目架构

### 测试文件组织（55 个测试，5 个文件）

| 模块 | 文件 | 测试数 | 覆盖范围 |
|------|------|--------|---------|
| **商家列表页** | `tests/merchants.spec.ts` | 21 | 基础渲染、搜索、清除、错误处理 |
| **商家详情页** | `tests/merchant-detail.spec.ts` | 11 | 商家信息、分类导航、菜品列表 |
| **菜品详情页** | `tests/dish-detail.spec.ts` | 18 | 规格选择、价格计算、多规格场景 |
| **导航流程** | `tests/navigation.spec.ts` | 3 | 完整用户旅程（首页→商家→菜品→规格） |
| **404 错误页** | `tests/404.spec.ts` | 2 | 404 页面、不存在资源处理 |

### Page Object 模式（3 个页面对象）

所有测试通过 Page Object 与 UI 交互，提高代码复用性和可维护性。

#### MerchantsPage（`pages/MerchantsPage.ts`）
```typescript
class MerchantsPage {
  searchInput: Locator        // 搜索框
  merchantCards: Locator      // 商家卡片列表
  resultCount: Locator        // "共 X 家" 统计
  emptyState: Locator         // 暂无商家
  errorMessage: Locator       // 错误提示

  async goto()                // 导航到首页
  async search(keyword)       // 搜索（内置结果等待）
  async clearSearch()         // 清除搜索
  async clickMerchantCard(index)  // 点击商家卡片
}
```

#### MerchantDetailPage（`pages/MerchantDetailPage.ts`）
```typescript
class MerchantDetailPage {
  merchantName: Locator       // 商家名称
  categoryNav: Locator        // 分类导航
  dishCards: Locator          // 菜品卡片
  errorMessage: Locator       // 错误提示

  async goto(merchantId)      // 导航到 /merchant/:id
  async clickCategory(name)   // 点击分类
  async clickDishCard(index)  // 点击菜品
}
```

#### DishDetailPage（`pages/DishDetailPage.ts`）
```typescript
class DishDetailPage {
  dishName: Locator           // 菜品名称
  specSection: Locator        // "选择规格" 区域
  priceSummary: Locator       // "价格明细" 区域
  totalPrice: Locator         // 底部合计价格
  errorMessage: Locator       // 错误提示

  async goto(dishId)          // 导航到 /dish/:id
  async selectSpec(specName, optionName)  // 选择规格
  getHeaderPrice()            // 获取顶部价格
  getFooterTotalPrice()       // 获取底部合计价格
}
```

### 辅助工具

#### Fixtures（`fixtures/index.ts`）
- 自定义 Playwright fixtures，自动为每个测试注入 Page Objects
- 使用示例：`test("某测试", async ({ merchantsPage }) => { ... })`

#### API 辅助函数（`helpers/api.ts`）
- **getMerchantIdByName(name)** — 按名称查询商家 ID
- **getDishIdByName(merchantId, dishName)** — 按名称查询菜品 ID
- **getDishWithoutSpecs(merchantId)** — 查询无规格菜品

**为何需要**：避免硬编码 ID，因为每次 seed 时 autoincrement 会累加，ID 会漂移。

## 常用测试模式

### 1. 基础渲染测试
```typescript
test("页面标题包含「外卖平台」", async ({ page }) => {
  await expect(page).toHaveTitle(/外卖平台/);
});

test("初始加载显示商家卡片", async ({ merchantsPage }) => {
  await merchantsPage.goto();
  await expect(merchantsPage.merchantCards.first()).toBeVisible();
  const count = await merchantsPage.merchantCards.count();
  expect(count).toBeGreaterThanOrEqual(1);
});
```

### 2. 用户交互测试
```typescript
test("搜索功能", async ({ merchantsPage }) => {
  await merchantsPage.goto();
  await merchantsPage.search("冠军汉堡");  // 内置等待
  const count = await merchantsPage.merchantCards.count();
  expect(count).toBeGreaterThanOrEqual(1);
  const name = await merchantsPage.merchantCards
    .first()
    .locator("h3")
    .textContent();
  expect(name).toContain("汉堡");
});
```

### 3. 价格计算测试（关键业务逻辑）
```typescript
test("规格选择后价格更新正确", async ({ dishDetailPage }) => {
  const MERCHANT_ID = await getMerchantIdByName("冠军汉堡");
  const { id } = await getDishIdByName(MERCHANT_ID, "冠军双层牛肉堡");
  
  await dishDetailPage.goto(id);
  await dishDetailPage.selectSpec("套餐", "套餐（含薯条+可乐）");
  
  // 检查基础价格 + 加价 = 合计
  const headerPrice = await dishDetailPage.getHeaderPrice();
  expect(headerPrice).toContainText("¥53.00");  // 38 + 15
});
```

### 4. 错误处理测试（API Mock）
```typescript
test("API 500 错误时显示错误提示", async ({ page, merchantsPage }) => {
  // 拦截 API 返回 500
  await page.route("**/api/merchants**", (route) => {
    route.fulfill({
      status: 500,
      body: JSON.stringify({ success: false, error: "服务器错误" }),
    });
  });
  
  await merchantsPage.goto();
  await expect(merchantsPage.errorMessage).toBeVisible();
  await expect(merchantsPage.errorMessage).toContainText("网络连接");
});
```

### 5. 完整用户流程测试
```typescript
test("首页 → 商家 → 菜品 → 规格选择 → 价格计算", async ({
  merchantsPage,
  merchantDetailPage,
  dishDetailPage,
  page,
}) => {
  // 第一步：进入首页
  await merchantsPage.goto();
  
  // 第二步：搜索并进入商家
  await merchantsPage.search("冠军汉堡");
  await merchantsPage.clickMerchantCard(0);
  await expect(page).toHaveURL(/\/merchant\/\d+/);
  
  // 第三步：点击菜品进入详情
  await merchantDetailPage.clickDishCard(0);
  await expect(page).toHaveURL(/\/dish\/\d+/);
  
  // 第四步：验证规格选择和价格
  await dishDetailPage.selectSpec("套餐", "套餐（含薯条+可乐）");
  const price = await dishDetailPage.getFooterTotalPrice();
  expect(price).toContainText("¥");
});
```

## 关键经验与最佳实践

### 1. 等待策略
```typescript
// ❌ 不足够（不保证 React 重渲染完成）
await page.waitForLoadState("networkidle");

// ✓ 最佳实践（显式元素等待）
await merchantsPage.merchantCards
  .first()
  .waitFor({ state: "visible", timeout: 10000 });
const count = await merchantsPage.merchantCards.count();
```

**原因**：React 可能在网络请求完成后还在更新 DOM，必须等待具体元素出现。

### 2. 搜索功能的等待机制
```typescript
// 在 MerchantsPage 中已实现
async search(keyword: string) {
  await this.searchInput.fill(keyword);
  await this.searchButton.click();
  
  // 等待搜索结果区更新：结果统计、空态或无结果提示
  await this.page
    .locator("text=/共 \\d+ 家/")
    .or(this.page.locator("text=暂无商家"))
    .or(this.page.locator("text=/未找到与.+相关的商家/"))
    .waitFor({ state: "visible", timeout: 10000 });
}
```

### 3. 避免硬编码 ID
```typescript
// ❌ 错误（ID 会因多次 seed 而漂移）
const MERCHANT_ID = 1;
await merchantDetailPage.goto(MERCHANT_ID);

// ✓ 正确（动态查询）
const MERCHANT_ID = await getMerchantIdByName("冠军汉堡");
await merchantDetailPage.goto(MERCHANT_ID);
```

### 4. 规格选择的正确方式
```typescript
// 在 DishDetailPage 中实现
async selectSpec(specName: string, optionName: string) {
  const specGroup = this.page
    .locator(`text=${specName}`)
    .locator("..")  // 向上找到分组容器
    .locator(`button:has-text("${optionName}")`);
  
  await specGroup.click();
  
  // 等待价格更新
  await this.totalPrice.waitFor({ state: "visible" });
}
```

### 5. 清库与重建的原因
- **每次测试前**：执行 `global-setup.ts`
- **删除数据库**：包括 `db`、`db-shm`、`db-wal`
- **重新迁移和种子**：确保 ID 从 1 开始，避免 ID 漂移
- **好处**：
  - 测试隔离性强
  - ID 可预测，可硬编码（若谨慎）
  - 每次运行数据完全一致

## 运行测试

### 命令参考

| 命令 | 说明 |
|------|------|
| `npm run test:e2e` | 运行所有 55 个测试（无头模式） |
| `npm run test:e2e:ui` | UI 调试模式（可视化调试器） |
| `npm run test:e2e:debug` | 逐步调试（自动打开 Inspector） |
| `npm run test:e2e:report` | 查看最后一次运行的 HTML 报告 |
| `npx playwright test merchants.spec.ts` | 运行单个文件 |
| `npx playwright test -g "搜索"` | 运行匹配模式的测试 |

### 关键配置参数

```typescript
// playwright.config.ts
fullyParallel: false    // 禁用并发（保护共享数据库）
workers: 1              // 单进程执行
retries: 0              // 本地无重试，CI 重试 2 次
webServer: [...]        // 自动启动后端 + 前端
globalSetup: "./global-setup.ts"  // 清库 → migrate → seed
```

## 测试覆盖范围

### 功能覆盖
- ✓ 商家列表展示与搜索
- ✓ 商家详情页加载与分类导航
- ✓ 菜品详情页渲染
- ✓ 规格选择与价格计算（正 delta、负 delta、0 delta）
- ✓ 价格明细展示
- ✓ 完整用户流程（首页→商家→菜品→规格）
- ✓ 错误页面与错误处理
- ✓ 404 页面

### 场景覆盖
- ✓ 有规格菜品（多规格选择）
- ✓ 无规格菜品（不显示规格区）
- ✓ 负 delta 规格（价格减少）
- ✓ 搜索成功与无结果
- ✓ 清除搜索恢复列表
- ✓ API 错误与错误重试
- ✓ 不存在的资源（404）

## 开发流程

### 添加新测试
1. **创建测试文件**：`tests/新功能.spec.ts`
2. **导入 fixtures**：`import { test, expect } from "../fixtures"`
3. **编写测试**：使用 Page Objects，遵循已有模式
4. **运行测试**：`npm run test:e2e:ui` 调试
5. **验证通过**：确保本地 55 个测试全部通过
6. **提交代码**：创建 Git 提交，包含测试和修改

### 修改现有测试
1. **识别 Page Object 变更**：检查 `pages/` 中是否需要调整选择器
2. **检查 API 契约**：确认 API 响应格式未变
3. **运行全部测试**：`npm run test:e2e` 确保无回归
4. **使用 UI 调试**：`npm run test:e2e:ui` 快速迭代

### CI/CD 集成
- 每次提交前运行 `npm run test:e2e`
- CI 中启用重试（2 次）以提高稳定性
- 生成 HTML 报告供审查

## 故障排查

### 常见问题

**Q: 测试显示 "Element is not attached to the DOM"**
```typescript
// ❌ 错误：获取引用后元素可能被卸载
const el = await merchantsPage.merchantCards.first();
await page.goto("/somewhere");
await el.click();  // 错误！

// ✓ 正确：重新定位元素
await merchantsPage.merchantCards.first().click();
```

**Q: 搜索后没有等待到结果更新**
```typescript
// ❌ 错误：仅等待网络空闲不足够
await merchantsPage.searchInput.fill("test");
await page.waitForLoadState("networkidle");

// ✓ 正确：等待具体 UI 元素
await merchantsPage.search("test");  // 已内置等待逻辑
```

**Q: 数据库 ID 与预期不符**
```
原因：可能是多次 seed 而未清库
解决：手动删除 data/food_delivery.db 及 .db-shm/.db-wal
或重新运行 npm run test:e2e（会自动清库）
```

**Q: 规格选择后价格没有更新**
```typescript
// ❌ 错误：未等待元素更新
await dishDetailPage.selectSpec("套餐", "套餐");
const price = await dishDetailPage.getHeaderPrice();  // 可能是旧值

// ✓ 正确：selectSpec 方法内已包含等待逻辑
await dishDetailPage.selectSpec("套餐", "套餐");
await dishDetailPage.totalPrice.waitFor({ state: "visible" });
const price = await dishDetailPage.getHeaderPrice();
```

## 定期维护任务

- **每周**：检查失败测试日志，更新 Page Objects
- **每月**：审查测试覆盖率，添加缺失的场景测试
- **变更前**：阅读最新的 seed.ts 和 API 契约
- **上线前**：运行完整的 55 个测试，确保无回归

## 进阶建议

1. **性能基准测试**：可在 `navigation.spec.ts` 中添加页面加载时间断言
2. **视觉回归测试**：使用 Playwright 的 `toHaveScreenshot()` 进行截图对比
3. **可访问性测试**：使用 `@axe-core/playwright` 检查 WCAG 合规性
4. **移动设备测试**：在 `playwright.config.ts` 添加 mobile 设备配置

## 相关文件速查

| 文件 | 用途 |
|------|------|
| `e2e/playwright.config.ts` | 核心配置：浏览器、超时、全局 setup |
| `e2e/global-setup.ts` | 全局初始化：清库→migrate→seed |
| `e2e/fixtures/index.ts` | 自定义 fixtures 注入 Page Objects |
| `e2e/pages/*.ts` | Page Objects（MerchantsPage、MerchantDetailPage、DishDetailPage） |
| `e2e/helpers/api.ts` | API 辅助函数（动态 ID 查询） |
| `e2e/tests/*.spec.ts` | 55 个具体测试用例 |
| `server/src/scripts/seed.ts` | 种子数据定义（15 商家、133 菜品） |

## 附录：Playwright 快速参考

### 常用 Locator 方法
```typescript
// 定位
page.locator("css=div.card")           // CSS 选择器
page.locator("text=搜索")              // 文本匹配
page.locator("button").first()         // 第一个
page.locator("a").nth(2)               // 第 n 个
page.getByRole("button", { name: "搜索" })  // 无障碍角色

// 交互
await element.click()                  // 点击
await element.fill("text")             // 填充输入框
await element.waitFor({ state: "visible" })  // 等待出现
await element.textContent()            // 获取文本

// 断言
await expect(element).toBeVisible()    // 可见
await expect(element).toContainText("文本")  // 包含文本
await expect(page).toHaveTitle(/标题/)  // 页面标题
```

## 版本信息

- Playwright: 1.44.0
- TypeScript: 最新
- Node.js: 24+
- 数据库: SQLite（每次测试前重建）
- 前端框架: React 18
- 后端框架: Express

---

**文档最后更新**：2026-04-04

如有问题，请查阅项目 CODEBUDDY.md 或联系开发团队。
