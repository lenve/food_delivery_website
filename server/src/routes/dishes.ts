import { Router, Request, Response } from "express";
import db from "../db";
import { MenuItem, DishSpec } from "../types";

const router = Router();

// GET /api/dishes/:id
router.get("/:id", (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      res.status(400).json({ success: false, error: "无效的菜品 ID" });
      return;
    }

    const dish = db
      .prepare(
        `SELECT id, restaurant_id, category, name, description,
                price, image_url, created_at, updated_at
         FROM menu_items WHERE id = ?`
      )
      .get(numericId) as MenuItem | undefined;

    if (!dish) {
      res.status(404).json({ success: false, error: "Dish not found" });
      return;
    }

    const specs = db
      .prepare(
        `SELECT id, dish_id, spec_name, option_name, price_delta, created_at, updated_at
         FROM dish_specs WHERE dish_id = ? ORDER BY spec_name, id`
      )
      .all(numericId) as DishSpec[];

    // 按 spec_name 分组（与 merchants.ts 保持一致，使用 Map）
    const specsMap = new Map<string, DishSpec[]>();
    for (const spec of specs) {
      if (!specsMap.has(spec.spec_name)) {
        specsMap.set(spec.spec_name, []);
      }
      specsMap.get(spec.spec_name)!.push(spec);
    }
    const specsObj = Object.fromEntries(specsMap);

    res.json({
      success: true,
      data: { ...dish, specs: specsObj },
    });
  } catch (err) {
    console.error("[routes/dishes]", err instanceof Error ? err.message : err);
    res.status(500).json({ success: false, error: "服务器内部错误" });
  }
});

export default router;
