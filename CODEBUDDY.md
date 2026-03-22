# CODEBUDDY.md

This file provides guidance to CodeBuddy Code when working with code in this repository.

---

# 外卖平台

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

```bash
npm run test:e2e         # 无头模式运行全部 55 个测试
npm run test:e2e:ui      # Playwright UI 模式（可视化调试）
npm run test:e2e:debug   # 调试模式（逐步执行）
npm run test:e2e:report  # 查看最近一次测试报告
```

> **注意**：E2E 测试在 `global-setup` 阶段会自动删除并重新创建数据库，无需手动执行 migrate/seed。
> 运行前请确保后端和前端的 npm 依赖已安装（`npm install`）。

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
- **数据库**: SQLite，路径 `server/data/food_delivery.db`（运行时自动创建）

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
│   │   ├── api.ts             # apiFetch 基础封装
│   │   ├── merchantService.ts # 商家 API + snake_case→camelCase 转换
│   │   └── dishService.ts     # 菜品 API + snake_case→camelCase 转换
│   ├── pages/                 # 页面级组件
│   └── components/            # 可复用组件
└── server/src/
    ├── index.ts               # Express 入口（端口 3001）
    ├── db.ts                  # SQLite 单例（WAL 模式 + 外键约束）
    ├── types/index.ts         # 后端 TypeScript 接口（snake_case）
    ├── routes/
    │   ├── merchants.ts       # GET /api/merchants, /api/merchants/:id
    │   └── dishes.ts          # GET /api/dishes/:id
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

### 后端 API（端口 3001）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/merchants` | 商家列表，支持 `?search=` |
| GET | `/api/merchants/:id` | 商家详情，含按 `category` 分组的菜单 |
| GET | `/api/dishes/:id` | 菜品详情，含按 `spec_name` 分组的规格 |
| GET | `/images/...` | 静态图片（映射到项目根目录 `images/`） |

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

`dish_specs.price_delta` 为相对基础价的差价（可正可负可为 0）。`DishDetailPage` 按 `spec_name` 分组展示规格，实时计算 `基础价 + 各选中规格 price_delta 之和`。

### Vite 代理（`client/vite.config.ts`）

开发环境将 `/api` 和 `/images` 代理到 `http://localhost:3001`，前端代码中无需硬编码后端地址。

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
