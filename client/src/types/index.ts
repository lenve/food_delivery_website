export interface Restaurant {
  id: number;
  name: string;
  logoUrl: string;
  address: string;
  phone: string;
  businessHours: string;
  rating: number;
  deliveryTime: number;
  minOrderPrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface MenuItem {
  id: number;
  restaurantId: number;
  category: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DishSpec {
  id: number;
  dishId: number;
  specName: string;
  optionName: string;
  priceDelta: number;
  createdAt: string;
  updatedAt: string;
}

export interface MenuCategory {
  category: string;
  items: MenuItem[];
}

export interface RestaurantDetail extends Restaurant {
  menu: MenuCategory[];
}

export interface DishDetail extends MenuItem {
  specs: Record<string, DishSpec[]>;
}

export type OrderStatus =
  | "PENDING"
  | "ACCEPTED"
  | "DELIVERING"
  | "DELIVERED"
  | "CANCELLED";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "待接单",
  ACCEPTED: "已接单",
  DELIVERING: "配送中",
  DELIVERED: "已送达",
  CANCELLED: "已取消",
};

export interface Order {
  id: number;
  token: string;
  restaurantId: number;
  status: OrderStatus;
  contactName: string;
  contactPhone: string;
  deliveryAddress: string;
  totalPrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: number;
  orderId: number;
  menuItemId: number;
  itemName: string;
  unitPrice: number;
  quantity: number;
  specSummary: string | null;
  createdAt: string;
}

export interface OrderStatusLog {
  id: number;
  orderId: number;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  changedAt: string;
  note: string | null;
}

export interface OrderDetail {
  order: Order;
  items: OrderItem[];
  statusLogs: OrderStatusLog[];
}

// 管理端订单含商家名
export interface AdminOrder extends Order {
  restaurantName: string;
}

export interface AdminOrderDetail {
  order: AdminOrder;
  items: OrderItem[];
  statusLogs: OrderStatusLog[];
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
