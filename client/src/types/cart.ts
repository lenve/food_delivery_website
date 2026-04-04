export interface SelectedSpec {
  specName: string;
  optionName: string;
  priceDelta: number;
}

export interface CartItem {
  dishId: number;
  dishName: string;
  restaurantId: number;
  restaurantName: string;
  basePrice: number;
  totalPrice: number;
  quantity: number;
  selectedSpecs: SelectedSpec[];
  /** 用于唯一标识同一菜品的不同规格组合，如 "大杯-全糖-少冰" */
  specKey: string;
}

export interface CartState {
  items: CartItem[];
  restaurantId: number | null;
  restaurantName: string | null;
}
