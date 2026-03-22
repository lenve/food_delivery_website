import { Router, Request, Response } from "express";
import db from "../db";
import { Restaurant, MenuItem } from "../types";

const router = Router();

// GET /api/merchants
router.get("/", (req: Request, res: Response) => {
  try {
    const { search } = req.query;

    let restaurants: Restaurant[];

    if (search && typeof search === "string" && search.trim() !== "") {
      restaurants = db
        .prepare(
          `SELECT * FROM restaurants WHERE name LIKE ? ORDER BY rating DESC`
        )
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

// GET /api/merchants/:id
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
      .prepare(
        `SELECT * FROM menu_items WHERE restaurant_id = ? ORDER BY category, name`
      )
      .all(id) as MenuItem[];

    // 按分类分组
    const menuMap = new Map<string, MenuItem[]>();
    for (const item of menuItems) {
      if (!menuMap.has(item.category)) {
        menuMap.set(item.category, []);
      }
      menuMap.get(item.category)!.push(item);
    }

    const menu = Array.from(menuMap.entries()).map(([category, items]) => ({
      category,
      items,
    }));

    res.json({
      success: true,
      data: { ...restaurant, menu },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

export default router;
