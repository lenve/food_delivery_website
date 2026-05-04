# CODEBUDDY.md

This file provides guidance to CodeBuddy Code when working with code in this repository.

---

# 外卖平台

## 业务背景

网页版外卖平台，支持完整的点餐到下单流程。顾客可以浏览商家、查看菜单、选择菜品规格、加入购物车、提交订单、查看订单状态。管理端支持接单、配送状态推进。用户认证功能属于后续阶段，当前版本不包含。

## 语言规范

- 所有文档和对话使用中文
- 专业术语保持英文（如 React、TypeScript、API 等）

## 开发命令

### 后端 (`server/`)

```bash
npm run migrate   # 建表（幂等，IF NOT EXISTS）
npm run seed      # 写入种子数据（15 商家 / 133 菜品 / 96 规格）
npm run dev       # nodemon + ts-node 热重载，端口 3001
npm run build     # tsc 编译到 dist/
npm run lint      # ESLint 检查 src/
npm run lint:fix  # ESLint 自动修复
```

首次启动必须先执行：`npm run migrate && npm run seed`

### 前端 (`client/`)

```bash
npm run dev       # Vite 开发服务器，端口 5173
npm run typecheck # tsc --noEmit，仅类型检查
npm run build     # tsc + vite build
npm run lint      # ESLint 检查 src/
npm run lint:fix  # ESLint 自动修复
```

### 端到端测试 (`e2e/`)

所有 E2E 命令须在 `e2e/` 目录下执行：

```bash
cd e2e
npm run test:e2e         # 无头模式运行全部 55 个测试
npm run test:e2e:ui      # Playwright UI 模式（可视化调试）
npm run test:e2e:debug   # 调试模式（逐步执行）
npm run test:e2e:report  # 查看最近一次测试报告

# 运行单个测试文件
npx playwright test tests/merchants.spec.ts

# 运行匹配关键词的测试
npx playwright test -g "搜索"
```

> **注意**：E2E `global-setup` 会**删除整个数据库文件**再重建（非 DELETE），确保 autoincrement ID 从 1 开始，无需手动执行 migrate/seed。
> 运行前请确保 `server/`、`client/`、`e2e/` 三个目录的 npm 依赖均已安装。

### 本地启动

```bash
# 终端 1
cd server && npm run dev

# 终端 2
cd client && npm run dev
# 访问 http://localhost:5173
```

## 技术栈

- **前端**: React 18 + TypeScript + Tailwind CSS + Vite
- **后端**: Express + TypeScript + better-sqlite3 **v12.x**（v9 不兼容 Node 24+）
- **数据库**: SQLite，路径 `data/food_delivery.db`（项目根目录，运行时自动创建）

## 项目架构

### 目录结构

```
food_delivery_website/
├── images/                    # 静态图片（由后端 Express 提供服务）
│   ├── restaurants/           # 商家图片（15 张）
│   └── dishes/                # 菜品图片（60 张）
├── client/src/
│   ├── App.tsx                # React Router 路由配置
│   ├── types/index.ts         # 所有前端 TypeScript 接口（camelCase）
│   ├── services/              # API 封装层，唯一允许调用 fetch 的地方
│   │   ├── api.ts             # apiFetch 基础封装（支持 fetch options）
│   │   ├── merchantService.ts # 商家 API + snake_case→camelCase 转换
│   │   ├── dishService.ts     # 菜品 API + snake_case→camelCase 转换
│   │   └── orderService.ts    # 订单 API（下单、查询、取消、管理端操作）
│   ├── pages/                 # 页面级组件
│   └── components/            # 可复用组件（含 CheckoutModal 结算弹窗）
└── server/src/
    ├── index.ts               # Express 入口（端口 3001）
    ├── db.ts                  # SQLite 单例（WAL 模式 + 外键约束）
    ├── types/index.ts         # 后端 TypeScript 接口（snake_case）
    ├── routes/
    │   ├── merchants.ts       # GET /api/merchants, /api/merchants/:id
    │   ├── dishes.ts          # GET /api/dishes/:id
    │   ├── orders.ts          # 顾客订单接口
    │   └── adminOrders.ts     # 管理端订单接口
    └── scripts/
        ├── migrate.ts         # 建表
        └── seed.ts            # 种子数据
```

### 前端路由（`client/src/App.tsx`）

| 路径 | 页面 | 功能 |
|------|------|------|
| `/` | MerchantsPage | 商家列表 + 搜索 |
| `/merchant/:id` | MerchantDetailPage | 商家信息 + 分类菜单 |
| `/dish/:id` | DishDetailPage | 菜品详情 + 规格选择 + 实时价格计算 |
| `/orders` | MyOrdersPage | 顾客订单列表（按 token 存 localStorage） |
| `/order/:id` | OrderDetailPage | 订单详情 + 取消订单 |
| `/admin` | AdminOrdersPage | 管理端订单列表（按状态筛选） |
| `/admin/order/:id` | AdminOrderDetailPage | 管理端订单详情 + 状态推进 |

### 后端 API（端口 3001）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/merchants` | 商家列表，支持 `?search=` |
| GET | `/api/merchants/:id` | 商家详情，含按 `category` 分组的菜单 |
| GET | `/api/dishes/:id` | 菜品详情，含按 `spec_name` 分组的规格 |
| GET | `/images/...` | 静态图片（映射到项目根目录 `images/`） |
| POST | `/api/orders` | 顾客提交订单，返回 `{ orderId, token }` |
| GET | `/api/orders/:token` | 按 token 查询订单详情（含 items、statusLogs） |
| PATCH | `/api/orders/:token/cancel` | 顾客取消订单（仅 PENDING/ACCEPTED 状态可取消） |
| GET | `/api/admin/orders` | 管理端订单列表，支持 `?status=` 筛选 |
| GET | `/api/admin/orders/:id` | 管理端订单详情 |
| PATCH | `/api/admin/orders/:id/advance` | 推进订单状态（按状态机规则）|

### 核心设计：snake_case ↔ camelCase 转换层

后端数据库和 API 全部使用 snake_case，前端组件使用 camelCase。**转换统一发生在 `client/src/services/` 层**，组件内不处理原始 API 数据。

```
DB (snake_case) → Express JSON (snake_case) → services/ 转换 → 组件 (camelCase)
```

每个 service 文件的模式：
1. 定义 `Raw*` 接口，对应后端返回的 snake_case 结构
2. 定义 `to*()` 转换函数，将 `Raw*` 映射为前端 camelCase 接口
3. 导出的 API 函数内部调用 `apiFetch<Raw*>()` 再经 `to*()` 转换后返回

**新增 API 端点时必须遵循此模式。**

### 数据库表（`server/src/scripts/migrate.ts`）

| 表 | 关键字段 |
|---|---|
| `restaurants` | `id`, `name`, `logo_url`, `rating`, `delivery_time`, `min_order_price` |
| `menu_items` | `id`, `restaurant_id`, `category`, `name`, `price`, `image_url` |
| `dish_specs` | `id`, `dish_id`, `spec_name`, `option_name`, `price_delta` |
| `orders` | `id`, `token`(UNIQUE), `restaurant_id`, `status`, `contact_name`, `contact_phone`, `delivery_address`, `total_price` |
| `order_items` | `id`, `order_id`, `menu_item_id`, `item_name`, `unit_price`, `quantity`, `spec_summary` |
| `order_status_logs` | `id`, `order_id`, `from_status`, `to_status`, `changed_at`, `note` |

`dish_specs.price_delta` 为相对基础价的差价（可正可负可为 0）。`DishDetailPage` 按 `spec_name` 分组展示规格，实时计算 `基础价 + 各选中规格 price_delta 之和`。

订单状态机：`PENDING → ACCEPTED → DELIVERING → DELIVERED`，任意阶段可转为 `CANCELLED`（顾客只能在 PENDING/ACCEPTED 时取消，管理端无限制）。状态转换规则定义在 `server/src/types/index.ts` 的 `VALID_TRANSITIONS` 常量中。

顾客通过 `token`（UUID）标识订单归属，token 存储在 localStorage，无需用户登录。

### Vite 代理（`client/vite.config.ts`）

开发环境将 `/api` 和 `/images` 代理到 `http://localhost:3001`，前端代码中无需硬编码后端地址。

### 图片静态服务（`server/src/index.ts`）

```typescript
app.use("/images", express.static(path.resolve(__dirname, "../..", "images")));
```

- ts-node 运行时 `__dirname` = `server/src`，因此 `../../images` 指向项目根目录 `images/`
- 图片文件存放于根目录 `images/restaurants/`（15 张）和 `images/dishes/`（60 张）
- `seed.ts` 中 `image_url` 字段必须与 `images/dishes/` 下的实际文件名严格匹配

### E2E 测试架构（`e2e/`）

```
e2e/
├── playwright.config.ts   # 配置：单进程、自动启动前后端、baseURL=localhost:5173
├── global-setup.ts        # 每次运行前清库 → migrate → seed（保证 ID 从 1 开始）
├── fixtures/index.ts      # 自定义 fixture，注入 Page Objects
├── helpers/api.ts         # 按名称动态查询商家/菜品 ID（避免 ID 漂移）
├── pages/                 # Page Objects（MerchantsPage、MerchantDetailPage、DishDetailPage）
└── tests/                 # 测试文件（6 个文件，含订单系统测试）
```

**关键约定**：测试中禁止硬编码数据库 ID，必须通过 `helpers/api.ts` 按名称动态查询，因为 seed 使用 DELETE + INSERT（非删文件重建）时 autoincrement ID 会累加漂移。`global-setup` 通过删除 `.db` 文件来规避此问题，但测试代码本身不应依赖具体 ID 值。

### 已知技术债务（代码评审记录）

以下问题在代码评审中被识别。**所有问题已于 commit `e21b073` 修复完毕。**

| 优先级 | 问题 | 文件 | 状态 |
|--------|------|------|------|
| P0 | CORS 完全开放 | `server/src/index.ts` | ✅ 已修复：限制为 `localhost:5173`，支持 `ALLOWED_ORIGIN` 环境变量 |
| P0 | 缺少全局错误处理中间件 | `server/src/index.ts` | ✅ 已修复：添加 4 参数 `ErrorRequestHandler`，统一返回 JSON |
| P1 | 缺少数据库索引 | `server/src/scripts/migrate.ts` | ✅ 已修复：`idx_menu_items_restaurant_id`、`idx_dish_specs_dish_id`、`idx_restaurants_name` |
| P1 | 外键无级联删除 | `server/src/scripts/migrate.ts` | ✅ 已修复：两个外键均添加 `ON DELETE CASCADE` |
| P2 | `SELECT *` 包含冗余字段 | `server/src/routes/merchants.ts`、`dishes.ts` | ✅ 已修复：全部改为明确字段列表 |
| P2 | `lastInsertRowid as number` | `server/src/scripts/seed.ts` | ✅ 已修复：改为 `Number(result.lastInsertRowid)` |
| P2 | 规格分组逻辑不一致 | `server/src/routes/dishes.ts` | ✅ 已修复：统一改用 `Map`，与 `merchants.ts` 一致 |
| P2 | `console.error` 打印原始 `err` 对象 | `server/src/routes/` | ✅ 已修复：只打印 `err.message`，加模块前缀 `[routes/*]` |
| P2 | 500 错误信息为英文 | `server/src/routes/` | ✅ 已修复：统一为中文"服务器内部错误" |
| P3 | 错误信息中英文混用 | `server/src/routes/` | ✅ 已修复：404 信息统一为中文（"商家不存在"、"菜品不存在"、"接口不存在"） |
| P3 | PORT 硬编码 | `server/src/index.ts` | ✅ 已修复：`parseInt(process.env.PORT ?? "3001", 10)` |

## 代码规范

**禁止使用 `any` 类型**，所有变量和函数必须有明确的类型定义。

- TypeScript 严格模式（`strict: true`）
- Functional Components + Hooks（不使用 class 组件）
- `async/await` 处理异步（不使用 `.then()` 链式调用）
- **所有 API 调用通过 `services/` 层**，组件内禁止直接 `fetch()`
- 页面级组件放 `pages/`，可复用组件放 `components/`
- 使用 Tailwind CSS utility classes（不写自定义 CSS）
- 所有组件 props 必须定义 TypeScript 接口
- `try-catch` 统一处理 API 错误，展示用户友好的错误提示

### ESLint 配置

| 目录 | 配置文件 | 格式 |
|---|---|---|
| `client/` | `eslint.config.js` | ESM flat config（`"type": "module"`） |
| `server/` | `eslint.config.cjs` | CommonJS flat config |

**规则说明：**
- 基础：`eslint:recommended`
- TypeScript：`@typescript-eslint/recommended`，`@typescript-eslint/no-explicit-any: error`
- client 额外：`eslint-plugin-react` + `eslint-plugin-react-hooks`（`react/react-in-jsx-scope` 关闭，`react/prop-types` 关闭）

提交代码前建议先运行 `npm run lint`，或使用 `npm run lint:fix` 自动修复。

## API 规范

- RESTful 风格，资源名用复数形式
- **所有响应必须使用统一格式，禁止返回裸数据**：
  - 成功：`{ success: true, data: ... }`
  - 失败：`{ success: false, error: "..." }`
- 错误统一使用 HTTP 状态码 + `error` 字段描述

## 数据库规范

- 表名 snake_case 复数（`restaurants`, `menu_items`）
- 字段名 snake_case（`delivery_time`, `min_order_price`）
- 每张表必须有 `id` 主键、`created_at`、`updated_at`
- 外键格式：`{关联表单数}_id`（如 `restaurant_id`）

## 命名规范

- 组件文件：PascalCase（`RestaurantCard.tsx`）
- 工具函数/hooks：camelCase（`useCart.ts`）
- TypeScript 接口：PascalCase（`Restaurant`, `MenuItemProps`）
- CSS 类名使用 Tailwind utility classes，不自定义 class 名

## Git 规范

使用 conventional commit 格式：`feat|fix|refactor|docs(scope): message`
