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

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
