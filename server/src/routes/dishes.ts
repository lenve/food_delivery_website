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
      .prepare(`SELECT * FROM menu_items WHERE id = ?`)
      .get(numericId) as MenuItem | undefined;

    if (!dish) {
      res.status(404).json({ success: false, error: "Dish not found" });
      return;
    }

    const specs = db
      .prepare(
        `SELECT * FROM dish_specs WHERE dish_id = ? ORDER BY spec_name, id`
      )
      .all(numericId) as DishSpec[];

    // 按 spec_name 分组
    const specsMap: Record<string, DishSpec[]> = {};
    for (const spec of specs) {
      if (!specsMap[spec.spec_name]) {
        specsMap[spec.spec_name] = [];
      }
      specsMap[spec.spec_name].push(spec);
    }

    res.json({
      success: true,
      data: { ...dish, specs: specsMap },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

export default router;
