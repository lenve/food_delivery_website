import db from "../db";

function migrate(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS restaurants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      logo_url TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      business_hours TEXT NOT NULL,
      rating REAL NOT NULL DEFAULT 5.0,
      delivery_time INTEGER NOT NULL,
      min_order_price REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      restaurant_id INTEGER NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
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
      dish_id INTEGER NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
      spec_name TEXT NOT NULL,
      option_name TEXT NOT NULL,
      price_delta REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 高频查询字段索引（外键关联查询 + 商家名搜索）
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_menu_items_restaurant_id ON menu_items(restaurant_id);
    CREATE INDEX IF NOT EXISTS idx_dish_specs_dish_id ON dish_specs(dish_id);
    CREATE INDEX IF NOT EXISTS idx_restaurants_name ON restaurants(name);
  `);

  console.log("Migration completed successfully.");
}

migrate();
