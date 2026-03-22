import { DishDetail, DishSpec } from "../types";
import { apiFetch } from "./api";

// 后端返回的 snake_case 结构
interface RawDishSpec {
  id: number;
  dish_id: number;
  spec_name: string;
  option_name: string;
  price_delta: number;
  created_at: string;
  updated_at: string;
}

interface RawDishDetail {
  id: number;
  restaurant_id: number;
  category: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  specs: Record<string, RawDishSpec[]>;
}

function toDishSpec(raw: RawDishSpec): DishSpec {
  return {
    id: raw.id,
    dishId: raw.dish_id,
    specName: raw.spec_name,
    optionName: raw.option_name,
    priceDelta: raw.price_delta,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
}

export async function getDishDetail(id: number): Promise<DishDetail> {
  const raw = await apiFetch<RawDishDetail>(`/api/dishes/${id}`);

  const specs: Record<string, DishSpec[]> = {};
  for (const [specName, rawSpecs] of Object.entries(raw.specs)) {
    specs[specName] = rawSpecs.map(toDishSpec);
  }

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
    specs,
  };
}
