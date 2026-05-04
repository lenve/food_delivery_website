import { Router, Request, Response } from "express";
import { randomUUID } from "crypto";
import db from "../db";
import {
  Order,
  OrderItem,
  OrderStatusLog,
  OrderStatus,
  VALID_TRANSITIONS,
  CUSTOMER_CANCELLABLE,
} from "../types";

const router = Router();

// ─── 请求体类型 ──────────────────────────────────────────────────────────────

interface PlaceOrderItemBody {
  menuItemId: number;
  itemName: string;
  unitPrice: number;
  quantity: number;
  specSummary?: string | null;
}

interface PlaceOrderBody {
  restaurantId: number;
  items: PlaceOrderItemBody[];
  contactName: string;
  contactPhone: string;
  deliveryAddress: string;
}

// ─── 工具函数 ────────────────────────────────────────────────────────────────

function extractToken(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

// ─── POST /api/orders ────────────────────────────────────────────────────────

router.post("/", (req: Request, res: Response) => {
  try {
    const body = req.body as PlaceOrderBody;

    // 基础校验
    if (
      !body.restaurantId ||
      !body.contactName?.trim() ||
      !body.contactPhone?.trim() ||
      !body.deliveryAddress?.trim() ||
      !Array.isArray(body.items) ||
      body.items.length === 0
    ) {
      res.status(400).json({ success: false, error: "缺少必填字段" });
      return;
    }

    // 服务端计算总价
    const totalPrice = body.items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );

    const token = randomUUID();

    // 事务：写入 orders + order_items + 初始状态日志
    const insertOrder = db.prepare(`
      INSERT INTO orders (token, restaurant_id, status, contact_name, contact_phone, delivery_address, total_price)
      VALUES (?, ?, 'PENDING', ?, ?, ?, ?)
    `);

    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, menu_item_id, item_name, unit_price, quantity, spec_summary)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const insertLog = db.prepare(`
      INSERT INTO order_status_logs (order_id, from_status, to_status, note)
      VALUES (?, NULL, 'PENDING', '订单创建')
    `);

    const transaction = db.transaction(() => {
      const orderResult = insertOrder.run(
        token,
        body.restaurantId,
        body.contactName.trim(),
        body.contactPhone.trim(),
        body.deliveryAddress.trim(),
        Math.round(totalPrice * 100) / 100
      );
      const orderId = Number(orderResult.lastInsertRowid);

      for (const item of body.items) {
        insertItem.run(
          orderId,
          item.menuItemId,
          item.itemName,
          item.unitPrice,
          item.quantity,
          item.specSummary ?? null
        );
      }

      insertLog.run(orderId);
      return orderId;
    });

    const orderId = transaction();
    res.status(201).json({ success: true, data: { orderId, token } });
  } catch (err) {
    console.error("[routes/orders] POST /", err instanceof Error ? err.message : err);
    res.status(500).json({ success: false, error: "服务器内部错误" });
  }
});

// ─── GET /api/orders/:id ─────────────────────────────────────────────────────

router.get("/:id", (req: Request, res: Response) => {
  try {
    const orderId = parseInt(req.params.id, 10);
    if (isNaN(orderId)) {
      res.status(404).json({ success: false, error: "订单不存在" });
      return;
    }

    const token = extractToken(req.headers.authorization);
    if (!token) {
      res.status(404).json({ success: false, error: "订单不存在" });
      return;
    }

    const order = db
      .prepare(
        `SELECT id, token, restaurant_id, status, contact_name, contact_phone,
                delivery_address, total_price, created_at, updated_at
         FROM orders WHERE id = ? AND token = ?`
      )
      .get(orderId, token) as Order | undefined;

    if (!order) {
      res.status(404).json({ success: false, error: "订单不存在" });
      return;
    }

    const items = db
      .prepare(
        `SELECT id, order_id, menu_item_id, item_name, unit_price, quantity, spec_summary, created_at
         FROM order_items WHERE order_id = ?`
      )
      .all(orderId) as OrderItem[];

    const statusLogs = db
      .prepare(
        `SELECT id, order_id, from_status, to_status, changed_at, note
         FROM order_status_logs WHERE order_id = ? ORDER BY changed_at ASC`
      )
      .all(orderId) as OrderStatusLog[];

    res.json({ success: true, data: { order, items, statusLogs } });
  } catch (err) {
    console.error("[routes/orders] GET /:id", err instanceof Error ? err.message : err);
    res.status(500).json({ success: false, error: "服务器内部错误" });
  }
});

// ─── POST /api/orders/:id/cancel ─────────────────────────────────────────────

router.post("/:id/cancel", (req: Request, res: Response) => {
  try {
    const orderId = parseInt(req.params.id, 10);
    if (isNaN(orderId)) {
      res.status(404).json({ success: false, error: "订单不存在" });
      return;
    }

    const token = extractToken(req.headers.authorization);
    if (!token) {
      res.status(404).json({ success: false, error: "订单不存在" });
      return;
    }

    const order = db
      .prepare(`SELECT id, status FROM orders WHERE id = ? AND token = ?`)
      .get(orderId, token) as Pick<Order, "id" | "status"> | undefined;

    if (!order) {
      res.status(404).json({ success: false, error: "订单不存在" });
      return;
    }

    const currentStatus = order.status as OrderStatus;

    if (!CUSTOMER_CANCELLABLE.includes(currentStatus)) {
      res.status(400).json({ success: false, error: "配送中的订单无法取消" });
      return;
    }

    // 检查 CANCELLED → CANCELLED 不合法
    if (!VALID_TRANSITIONS[currentStatus].includes("CANCELLED")) {
      res.status(400).json({ success: false, error: "当前状态不允许此操作" });
      return;
    }

    const updateOrder = db.prepare(
      `UPDATE orders SET status = 'CANCELLED', updated_at = datetime('now') WHERE id = ?`
    );
    const insertLog = db.prepare(
      `INSERT INTO order_status_logs (order_id, from_status, to_status, note) VALUES (?, ?, 'CANCELLED', '顾客主动取消')`
    );

    db.transaction(() => {
      updateOrder.run(orderId);
      insertLog.run(orderId, currentStatus);
    })();

    res.json({ success: true, data: { orderId, status: "CANCELLED" } });
  } catch (err) {
    console.error("[routes/orders] POST /:id/cancel", err instanceof Error ? err.message : err);
    res.status(500).json({ success: false, error: "服务器内部错误" });
  }
});

export default router;
