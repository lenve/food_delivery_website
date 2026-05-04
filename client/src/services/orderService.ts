import { apiFetch } from "./api";
import {
  OrderDetail,
  AdminOrder,
  AdminOrderDetail,
  OrderStatus,
  Order,
  OrderItem,
  OrderStatusLog,
} from "../types";

// ─── Raw 类型（snake_case，与后端 API 一致） ─────────────────────────────────

interface RawOrder {
  id: number;
  token: string;
  restaurant_id: number;
  status: OrderStatus;
  contact_name: string;
  contact_phone: string;
  delivery_address: string;
  total_price: number;
  created_at: string;
  updated_at: string;
}

interface RawAdminOrder extends RawOrder {
  restaurant_name: string;
}

interface RawOrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  item_name: string;
  unit_price: number;
  quantity: number;
  spec_summary: string | null;
  created_at: string;
}

interface RawOrderStatusLog {
  id: number;
  order_id: number;
  from_status: OrderStatus | null;
  to_status: OrderStatus;
  changed_at: string;
  note: string | null;
}

interface RawOrderDetail {
  order: RawOrder;
  items: RawOrderItem[];
  statusLogs: RawOrderStatusLog[];
}

interface RawAdminOrderDetail {
  order: RawAdminOrder;
  items: RawOrderItem[];
  statusLogs: RawOrderStatusLog[];
}

// ─── 转换函数 ────────────────────────────────────────────────────────────────

function toOrder(raw: RawOrder): Order {
  return {
    id: raw.id,
    token: raw.token,
    restaurantId: raw.restaurant_id,
    status: raw.status,
    contactName: raw.contact_name,
    contactPhone: raw.contact_phone,
    deliveryAddress: raw.delivery_address,
    totalPrice: raw.total_price,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
}

function toAdminOrder(raw: RawAdminOrder): AdminOrder {
  return {
    ...toOrder(raw),
    restaurantName: raw.restaurant_name,
  };
}

function toOrderItem(raw: RawOrderItem): OrderItem {
  return {
    id: raw.id,
    orderId: raw.order_id,
    menuItemId: raw.menu_item_id,
    itemName: raw.item_name,
    unitPrice: raw.unit_price,
    quantity: raw.quantity,
    specSummary: raw.spec_summary,
    createdAt: raw.created_at,
  };
}

function toOrderStatusLog(raw: RawOrderStatusLog): OrderStatusLog {
  return {
    id: raw.id,
    orderId: raw.order_id,
    fromStatus: raw.from_status,
    toStatus: raw.to_status,
    changedAt: raw.changed_at,
    note: raw.note,
  };
}

// ─── 下单请求体类型 ──────────────────────────────────────────────────────────

export interface PlaceOrderItemRequest {
  menuItemId: number;
  itemName: string;
  unitPrice: number;
  quantity: number;
  specSummary?: string | null;
}

export interface PlaceOrderRequest {
  restaurantId: number;
  items: PlaceOrderItemRequest[];
  contactName: string;
  contactPhone: string;
  deliveryAddress: string;
}

export interface PlaceOrderResult {
  orderId: number;
  token: string;
}

// ─── API 函数 ────────────────────────────────────────────────────────────────

export async function placeOrder(req: PlaceOrderRequest): Promise<PlaceOrderResult> {
  const response = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      restaurantId: req.restaurantId,
      items: req.items.map((item) => ({
        menuItemId: item.menuItemId,
        itemName: item.itemName,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        specSummary: item.specSummary ?? null,
      })),
      contactName: req.contactName,
      contactPhone: req.contactPhone,
      deliveryAddress: req.deliveryAddress,
    }),
  });

  if (!response.ok) {
    const json = await response.json() as { success: false; error: string };
    throw new Error(json.error ?? "下单失败");
  }

  const json = await response.json() as { success: true; data: PlaceOrderResult };
  if (!json.success) {
    throw new Error("下单失败");
  }
  return json.data;
}

export async function getOrder(id: number, token: string): Promise<OrderDetail> {
  const raw = await apiFetch<RawOrderDetail>(`/api/orders/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    order: toOrder(raw.order),
    items: raw.items.map(toOrderItem),
    statusLogs: raw.statusLogs.map(toOrderStatusLog),
  };
}

export async function cancelOrder(id: number, token: string): Promise<void> {
  const response = await fetch(`/api/orders/${id}/cancel`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const json = await response.json() as { success: false; error: string };
    throw new Error(json.error ?? "取消失败");
  }
}

export async function getAdminOrders(status?: OrderStatus): Promise<AdminOrder[]> {
  const url = status ? `/api/admin/orders?status=${status}` : "/api/admin/orders";
  const raws = await apiFetch<RawAdminOrder[]>(url);
  return raws.map(toAdminOrder);
}

export async function getAdminOrder(id: number): Promise<AdminOrderDetail> {
  const raw = await apiFetch<RawAdminOrderDetail>(`/api/admin/orders/${id}`);
  return {
    order: toAdminOrder(raw.order),
    items: raw.items.map(toOrderItem),
    statusLogs: raw.statusLogs.map(toOrderStatusLog),
  };
}

export async function advanceOrderStatus(
  id: number,
  status: OrderStatus
): Promise<AdminOrder> {
  const response = await fetch(`/api/admin/orders/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) {
    const json = await response.json() as { success: false; error: string };
    throw new Error(json.error ?? "操作失败");
  }
  const json = await response.json() as { success: true; data: { order: RawAdminOrder } };
  return toAdminOrder(json.data.order);
}
