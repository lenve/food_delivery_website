export interface Restaurant {
  id: number;
  name: string;
  logo_url: string;
  address: string;
  phone: string;
  business_hours: string;
  rating: number;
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
  created_at: string;
  updated_at: string;
}

export interface DishSpec {
  id: number;
  dish_id: number;
  spec_name: string;
  option_name: string;
  price_delta: number;
  created_at: string;
  updated_at: string;
}

// ─── 订单状态机 ──────────────────────────────────────────────────────────────

export type OrderStatus =
  | "PENDING"
  | "ACCEPTED"
  | "DELIVERING"
  | "DELIVERED"
  | "CANCELLED";

// 合法的状态转换规则：key 为当前状态，value 为允许转入的目标状态列表
export const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["ACCEPTED", "CANCELLED"],
  ACCEPTED: ["DELIVERING", "CANCELLED"],
  DELIVERING: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
};

// 顾客可以取消的状态（DELIVERING 及之后不允许顾客取消）
export const CUSTOMER_CANCELLABLE: OrderStatus[] = ["PENDING", "ACCEPTED"];

export interface Order {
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

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  item_name: string;
  unit_price: number;
  quantity: number;
  spec_summary: string | null;
  created_at: string;
}

export interface OrderStatusLog {
  id: number;
  order_id: number;
  from_status: OrderStatus | null;
  to_status: OrderStatus;
  changed_at: string;
  note: string | null;
}

// ─── API ─────────────────────────────────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
