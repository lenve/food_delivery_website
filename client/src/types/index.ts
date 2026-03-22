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

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
