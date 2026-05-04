import { Router, Request, Response } from "express";
import db from "../db";
import { Order, OrderItem, OrderStatusLog, OrderStatus, VALID_TRANSITIONS } from "../types";

const router = Router();

// ─── GET /api/admin/orders ───────────────────────────────────────────────────

router.get("/", (req: Request, res: Response) => {
  try {
    const { status } = req.query;

    let orders: (Order & { restaurant_name: string })[];

    if (status && typeof status === "string") {
      const validStatuses: OrderStatus[] = [
        "PENDING", "ACCEPTED", "DELIVERING", "DELIVERED", "CANCELLED",
      ];
      if (!validStatuses.includes(status as OrderStatus)) {
        res.status(400).json({ success: false, error: "无效的订单状态" });
        return;
      }
      orders = db
        .prepare(
          `SELECT o.id, o.token, o.restaurant_id, o.status, o.contact_name, o.contact_phone,
                  o.delivery_address, o.total_price, o.created_at, o.updated_at,
                  r.name AS restaurant_name
           FROM orders o
           JOIN restaurants r ON r.id = o.restaurant_id
           WHERE o.status = ?
           ORDER BY o.created_at DESC`
        )
        .all(status) as (Order & { restaurant_name: string })[];
    } else {
      orders = db
        .prepare(
          `SELECT o.id, o.token, o.restaurant_id, o.status, o.contact_name, o.contact_phone,
                  o.delivery_address, o.total_price, o.created_at, o.updated_at,
                  r.name AS restaurant_name
           FROM orders o
           JOIN restaurants r ON r.id = o.restaurant_id
           ORDER BY o.created_at DESC`
        )
        .all() as (Order & { restaurant_name: string })[];
    }

    res.json({ success: true, data: orders });
  } catch (err) {
    console.error("[routes/adminOrders] GET /", err instanceof Error ? err.message : err);
    res.status(500).json({ success: false, error: "服务器内部错误" });
  }
});

// ─── GET /api/admin/orders/:id ───────────────────────────────────────────────

router.get("/:id", (req: Request, res: Response) => {
  try {
    const orderId = parseInt(req.params.id, 10);
    if (isNaN(orderId)) {
      res.status(404).json({ success: false, error: "订单不存在" });
      return;
    }

    const order = db
      .prepare(
        `SELECT o.id, o.token, o.restaurant_id, o.status, o.contact_name, o.contact_phone,
                o.delivery_address, o.total_price, o.created_at, o.updated_at,
                r.name AS restaurant_name
         FROM orders o
         JOIN restaurants r ON r.id = o.restaurant_id
         WHERE o.id = ?`
      )
      .get(orderId) as (Order & { restaurant_name: string }) | undefined;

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
    console.error("[routes/adminOrders] GET /:id", err instanceof Error ? err.message : err);
    res.status(500).json({ success: false, error: "服务器内部错误" });
  }
});

// ─── PATCH /api/admin/orders/:id/status ─────────────────────────────────────

router.patch("/:id/status", (req: Request, res: Response) => {
  try {
    const orderId = parseInt(req.params.id, 10);
    if (isNaN(orderId)) {
      res.status(404).json({ success: false, error: "订单不存在" });
      return;
    }

    const { status: newStatus } = req.body as { status: OrderStatus };

    const validStatuses: OrderStatus[] = [
      "PENDING", "ACCEPTED", "DELIVERING", "DELIVERED", "CANCELLED",
    ];
    if (!newStatus || !validStatuses.includes(newStatus)) {
      res.status(400).json({ success: false, error: "无效的订单状态" });
      return;
    }

    const order = db
      .prepare(`SELECT id, status FROM orders WHERE id = ?`)
      .get(orderId) as Pick<Order, "id" | "status"> | undefined;

    if (!order) {
      res.status(404).json({ success: false, error: "订单不存在" });
      return;
    }

    const currentStatus = order.status as OrderStatus;

    if (!VALID_TRANSITIONS[currentStatus].includes(newStatus)) {
      res.status(400).json({ success: false, error: "当前状态不允许此操作" });
      return;
    }

    const updateOrder = db.prepare(
      `UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?`
    );
    const insertLog = db.prepare(
      `INSERT INTO order_status_logs (order_id, from_status, to_status) VALUES (?, ?, ?)`
    );

    db.transaction(() => {
      updateOrder.run(newStatus, orderId);
      insertLog.run(orderId, currentStatus, newStatus);
    })();

    const updated = db
      .prepare(
        `SELECT o.id, o.token, o.restaurant_id, o.status, o.contact_name, o.contact_phone,
                o.delivery_address, o.total_price, o.created_at, o.updated_at,
                r.name AS restaurant_name
         FROM orders o
         JOIN restaurants r ON r.id = o.restaurant_id
         WHERE o.id = ?`
      )
      .get(orderId) as Order & { restaurant_name: string };

    res.json({ success: true, data: { order: updated } });
  } catch (err) {
    console.error("[routes/adminOrders] PATCH /:id/status", err instanceof Error ? err.message : err);
    res.status(500).json({ success: false, error: "服务器内部错误" });
  }
});

export default router;
