/**
 * 通过 API 动态查询测试所需的 ID，避免因多次 seed 导致 ID 漂移。
 */

const BASE_URL = "http://localhost:3001";

interface MerchantItem {
  id: number;
  name: string;
}

interface MerchantsResponse {
  success: boolean;
  data: MerchantItem[];
}

interface DishItem {
  id: number;
  name: string;
  price: number;
}

interface MenuCategory {
  category: string;
  items: DishItem[];
}

interface MerchantDetailResponse {
  success: boolean;
  data: {
    id: number;
    name: string;
    menu: MenuCategory[];
  };
}

export async function getMerchantIdByName(name: string): Promise<number> {
  const res = await fetch(`${BASE_URL}/api/merchants`);
  const json = (await res.json()) as MerchantsResponse;
  const merchant = json.data.find((m) => m.name.includes(name));
  if (!merchant) throw new Error(`Merchant not found: ${name}`);
  return merchant.id;
}

export async function getDishIdByName(
  merchantId: number,
  dishName: string
): Promise<{ id: number; price: number }> {
  const res = await fetch(`${BASE_URL}/api/merchants/${merchantId}`);
  const json = (await res.json()) as MerchantDetailResponse;
  for (const cat of json.data.menu) {
    const dish = cat.items.find((d) => d.name.includes(dishName));
    if (dish) return { id: dish.id, price: dish.price };
  }
  throw new Error(`Dish not found: ${dishName} in merchant ${merchantId}`);
}

export async function getDishWithoutSpecs(merchantId: number): Promise<{ id: number; name: string; price: number }> {
  const res = await fetch(`${BASE_URL}/api/merchants/${merchantId}`);
  const json = (await res.json()) as MerchantDetailResponse;
  // 先找芝士培根堡（已知无规格），若失败则找任意无规格菜品
  for (const cat of json.data.menu) {
    const dish = cat.items.find((d) => d.name === "芝士培根堡");
    if (dish) return { id: dish.id, name: dish.name, price: dish.price };
  }
  throw new Error("芝士培根堡 not found");
}
