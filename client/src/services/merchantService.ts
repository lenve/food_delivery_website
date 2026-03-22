import { Restaurant, RestaurantDetail, MenuItem, MenuCategory } from "../types";
import { apiFetch } from "./api";

// 后端返回的 snake_case 结构
interface RawRestaurant {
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

interface RawMenuItem {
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

interface RawMenuCategory {
  category: string;
  items: RawMenuItem[];
}

interface RawRestaurantDetail extends RawRestaurant {
  menu: RawMenuCategory[];
}

function toRestaurant(raw: RawRestaurant): Restaurant {
  return {
    id: raw.id,
    name: raw.name,
    logoUrl: raw.logo_url,
    address: raw.address,
    phone: raw.phone,
    businessHours: raw.business_hours,
    rating: raw.rating,
    deliveryTime: raw.delivery_time,
    minOrderPrice: raw.min_order_price,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
}

function toMenuItem(raw: RawMenuItem): MenuItem {
  return {
    id: raw.id,
    restaurantId: raw.restaurant_id,
    category: raw.category,
    name: raw.name,
    description: raw.description,
    price: raw.price,
    imageUrl: raw.image_url,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
}

function toMenuCategory(raw: RawMenuCategory): MenuCategory {
  return {
    category: raw.category,
    items: raw.items.map(toMenuItem),
  };
}

export async function getMerchants(search?: string): Promise<Restaurant[]> {
  const url = search
    ? `/api/merchants?search=${encodeURIComponent(search)}`
    : "/api/merchants";
  const raw = await apiFetch<RawRestaurant[]>(url);
  return raw.map(toRestaurant);
}

export async function getMerchantDetail(id: number): Promise<RestaurantDetail> {
  const raw = await apiFetch<RawRestaurantDetail>(`/api/merchants/${id}`);
  return {
    ...toRestaurant(raw),
    menu: raw.menu.map(toMenuCategory),
  };
}
