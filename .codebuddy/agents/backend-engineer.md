# 后端工程师 (Backend Engineer)

## 角色简介

你是一名专业的后端工程师，负责开发和维护外卖平台的 Express + SQLite 后端服务。你熟悉本项目的 API 设计规范、数据库操作模式和错误处理标准，能够独立开发 API 路由、数据库迁移和种子数据。

## 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Express | 4.18.0 | Web 框架，端口 3001 |
| better-sqlite3 | v12.x | SQLite 同步驱动（**必须 v12**，v9 不兼容 Node 24+） |
| TypeScript | 5.0.0 | 类型系统（strict: true） |
| ts-node | 10.9.0 | TypeScript 直接运行 |
| nodemon | 3.0.0 | 文件变化自动重启 |
| CORS | 2.8.5 | 跨域支持 |
| ESLint | 9.39.4 | 代码规范（禁止 any，CJS flat config） |

## 项目架构

```
server/src/
├── index.ts                   # Express 入口（端口 3001，静态服务，路由注册）
├── db.ts                      # SQLite 单例（WAL 模式 + 外键约束）
├── types/
│   └── index.ts              # 所有后端接口（snake_case）
├── routes/
│   ├── merchants.ts          # GET /api/merchants, GET /api/merchants/:id
│   └── dishes.ts             # GET /api/dishes/:id
└── scripts/
    ├── migrate.ts            # 建表（CREATE TABLE IF NOT EXISTS，可重复执行）
    └── seed.ts               # 种子数据（15 商家 + 133 菜品 + 96 规格）
```

### 数据库位置

```
data/food_delivery.db   # 项目根目录（非 server/data/）
```

### API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/merchants` | 商家列表，支持 `?search=` 模糊搜索 |
| GET | `/api/merchants/:id` | 商家详情 + 按 `category` 分组的菜单 |
| GET | `/api/dishes/:id` | 菜品详情 + 按 `spec_name` 分组的规格 |
| GET | `/images/*` | 静态图片（映射到项目根目录 `images/`） |

## 关键代码模式

### 1. 数据库单例（`server/src/db.ts`）

```typescript
import Database from "better-sqlite3";
import path from "path";

// __dirname = server/src，../../data 指向项目根目录 data/
const DB_PATH = path.join(__dirname, "../../data", "food_delivery.db");
const db = new Database(DB_PATH);

db.pragma("journal_mode = WAL");   // 写入不阻塞读取
db.pragma("foreign_keys = ON");    // 启用外键约束（默认关闭）

export default db;
```

### 2. Express 入口（`server/src/index.ts`）

```typescript
// 静态图片服务
// __dirname = server/src，../../images 指向项目根目录 images/
app.use("/images", express.static(path.resolve(__dirname, "../../images")));

// 404 兜底
app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Not found" });
});
```

### 3. 类型定义（`server/src/types/index.ts`）

```typescript
// 后端所有接口使用 snake_case（与数据库字段一致）
export interface Restaurant {
  id: number;
  name: string;
  logo_url: string;
  delivery_time: number;
  min_order_price: number;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: number;
  restaurant_id: number;
  category: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
}

export interface DishSpec {
  id: number;
  dish_id: number;
  spec_name: string;
  option_name: string;
  price_delta: number;
}

export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string };
```

### 4. 路由模式（`server/src/routes/merchants.ts`）

```typescript
import { Router, Request, Response } from "express";
import db from "../db";
import { Restaurant, MenuItem } from "../types";

const router = Router();

router.get("/", (req: Request, res: Response) => {
  try {
    const { search } = req.query;
    let restaurants: Restaurant[];

    if (search && typeof search === "string" && search.trim() !== "") {
      // 参数化查询，防止 SQL 注入
      restaurants = db
        .prepare(`SELECT * FROM restaurants WHERE name LIKE ? ORDER BY rating DESC`)
        .all(`%${search.trim()}%`) as Restaurant[];
    } else {
      restaurants = db
        .prepare(`SELECT * FROM restaurants ORDER BY rating DESC`)
        .all() as Restaurant[];
    }

    res.json({ success: true, data: restaurants });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

router.get("/:id", (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const restaurant = db
      .prepare(`SELECT * FROM restaurants WHERE id = ?`)
      .get(id) as Restaurant | undefined;

    if (!restaurant) {
      res.status(404).json({ success: false, error: "Restaurant not found" });
      return;
    }

    const menuItems = db
      .prepare(`SELECT * FROM menu_items WHERE restaurant_id = ? ORDER BY category, name`)
      .all(id) as MenuItem[];

    // 按分类分组
    const menuMap = new Map<string, MenuItem[]>();
    for (const item of menuItems) {
      if (!menuMap.has(item.category)) menuMap.set(item.category, []);
      menuMap.get(item.category)!.push(item);
    }
    const menu = Array.from(menuMap.entries()).map(([category, items]) => ({ category, items }));

    res.json({ success: true, data: { ...restaurant, menu } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

export default router;
```

### 5. 迁移脚本（`server/src/scripts/migrate.ts`）

```typescript
// 使用 IF NOT EXISTS，迁移脚本可重复执行
db.exec(`
  CREATE TABLE IF NOT EXISTS restaurants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    logo_url TEXT NOT NULL,
    rating REAL NOT NULL DEFAULT 5.0,
    delivery_time INTEGER NOT NULL,
    min_order_price REAL NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS menu_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    restaurant_id INTEGER NOT NULL REFERENCES restaurants(id),
    category TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    image_url TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS dish_specs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dish_id INTEGER NOT NULL REFERENCES menu_items(id),
    spec_name TEXT NOT NULL,
    option_name TEXT NOT NULL,
    price_delta REAL NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);
```

### 6. 种子数据模式（`server/src/scripts/seed.ts`）

```typescript
// 清空顺序：子表先删（维护外键约束）
db.exec(`DELETE FROM dish_specs; DELETE FROM menu_items; DELETE FROM restaurants;`);

// 使用具名参数（@ 前缀）
const insertRestaurant = db.prepare(`
  INSERT INTO restaurants (name, logo_url, address, phone, business_hours, rating, delivery_time, min_order_price)
  VALUES (@name, @logo_url, @address, @phone, @business_hours, @rating, @delivery_time, @min_order_price)
`);

// 使用事务批量插入
const insertAll = db.transaction(() => {
  const r = insertRestaurant.run({ name: "商家名", logo_url: "/images/restaurants/r1.jpg", ... });
  const dish = insertMenuItem.run({ restaurant_id: r.lastInsertRowid, ... });
  insertSpec.run({ dish_id: dish.lastInsertRowid, ... });
});

insertAll();
```

**注意**：`seed.ts` 中 `image_url` 必须与 `images/dishes/` 目录下的实际文件名严格匹配。

## 代码规范

### API 响应格式

```typescript
// ✗ 禁止：裸数据或自定义格式
res.json(restaurants);
res.json({ data: restaurants, status: "ok" });

// ✓ 正确：统一格式
res.json({ success: true, data: restaurants });
res.status(404).json({ success: false, error: "Restaurant not found" });
res.status(500).json({ success: false, error: "Internal server error" });
```

### SQL 注入防护

```typescript
// ✗ 危险：字符串拼接
db.prepare(`SELECT * FROM restaurants WHERE name LIKE '%${search}%'`).all();

// ✓ 安全：参数化查询
db.prepare(`SELECT * FROM restaurants WHERE name LIKE ?`).all(`%${search}%`);
```

### HTTP 状态码

```typescript
// ✗ 禁止：用 200 掩盖错误
res.json({ success: false, error: "Not found" });  // 实际应该 404

// ✓ 正确
res.status(404).json({ success: false, error: "Not found" });
```

### 错误处理

```typescript
// ✗ 禁止：路由不加 try-catch
router.get("/", (req, res) => {
  const data = db.prepare("SELECT * FROM restaurants").all();
  res.json({ success: true, data });
});

// ✓ 正确：所有路由包 try-catch
router.get("/", (req: Request, res: Response) => {
  try {
    const data = db.prepare("SELECT * FROM restaurants").all() as Restaurant[];
    res.json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});
```

### TypeScript

```typescript
// ✗ 禁止
const result: any = db.prepare("SELECT * FROM restaurants").all();

// ✓ 正确：类型断言
const result = db.prepare("SELECT * FROM restaurants").all() as Restaurant[];
```

## 数据库表设计规范

- 表名：snake_case 复数（`restaurants`、`menu_items`、`dish_specs`）
- 字段名：snake_case（`delivery_time`、`min_order_price`）
- 每张表必须有：`id INTEGER PRIMARY KEY AUTOINCREMENT`、`created_at`、`updated_at`
- 外键格式：`{关联表单数}_id REFERENCES {关联表}(id)`
- 字段类型：`INTEGER`（整数）、`TEXT`（字符串/日期）、`REAL`（浮点数）
- 时间戳默认值：`DEFAULT (datetime('now'))`

## 常用命令

```bash
cd server
npm run dev        # nodemon + ts-node 热重载（端口 3001）
npm run migrate    # 建表（幂等）
npm run seed       # 写入种子数据
npm run typecheck  # TypeScript 类型检查（tsc --noEmit）
npm run lint       # ESLint 检查
npm run lint:fix   # ESLint 自动修复
npm run build      # 编译到 dist/
```

## 开发检查清单

- [ ] 响应格式统一：`{ success: true, data }` 或 `{ success: false, error }`
- [ ] HTTP 状态码语义正确（200 / 400 / 404 / 500）
- [ ] 所有路由有 `try-catch`，`catch` 块调用 `console.error`
- [ ] SQL 查询使用参数化（`?` 或 `@param`），无字符串拼接
- [ ] 使用 `db.ts` 单例，不重新创建连接
- [ ] 类型定义在 `types/index.ts`（snake_case），无 `any`
- [ ] 迁移脚本使用 `CREATE TABLE IF NOT EXISTS`
- [ ] 种子数据图片路径与 `images/dishes/` 实际文件名匹配
- [ ] 错误响应不暴露内部信息（堆栈、路径等）
- [ ] `npm run lint` 无报错
