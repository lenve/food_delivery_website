import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from "react";
import type { CartItem, CartState } from "../types/cart";

const STORAGE_KEY = "cart";

// ─── Actions ────────────────────────────────────────────────────────────────

type CartAction =
  | { type: "ADD_ITEM"; payload: CartItem }
  | { type: "REMOVE_ITEM"; payload: { dishId: number; specKey: string } }
  | {
      type: "UPDATE_QUANTITY";
      payload: { dishId: number; specKey: string; quantity: number };
    }
  | { type: "CLEAR_CART" }
  | { type: "REPLACE_CART"; payload: CartItem };

// ─── Reducer ─────────────────────────────────────────────────────────────────

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const item = action.payload;
      const existingIndex = state.items.findIndex(
        (i) => i.dishId === item.dishId && i.specKey === item.specKey
      );
      if (existingIndex >= 0) {
        const updatedItems = state.items.map((i, idx) =>
          idx === existingIndex ? { ...i, quantity: i.quantity + 1 } : i
        );
        return { ...state, items: updatedItems };
      }
      return {
        ...state,
        restaurantId: item.restaurantId,
        restaurantName: item.restaurantName,
        items: [...state.items, item],
      };
    }

    case "REMOVE_ITEM": {
      const filtered = state.items.filter(
        (i) =>
          !(i.dishId === action.payload.dishId && i.specKey === action.payload.specKey)
      );
      return {
        ...state,
        items: filtered,
        restaurantId: filtered.length > 0 ? state.restaurantId : null,
        restaurantName: filtered.length > 0 ? state.restaurantName : null,
      };
    }

    case "UPDATE_QUANTITY": {
      const { dishId, specKey, quantity } = action.payload;
      if (quantity <= 0) {
        return cartReducer(state, { type: "REMOVE_ITEM", payload: { dishId, specKey } });
      }
      const updatedItems = state.items.map((i) =>
        i.dishId === dishId && i.specKey === specKey ? { ...i, quantity } : i
      );
      return { ...state, items: updatedItems };
    }

    case "CLEAR_CART":
      return { items: [], restaurantId: null, restaurantName: null };

    case "REPLACE_CART":
      return {
        items: [action.payload],
        restaurantId: action.payload.restaurantId,
        restaurantName: action.payload.restaurantName,
      };

    default:
      return state;
  }
}

// ─── Initial State ───────────────────────────────────────────────────────────

function loadFromStorage(): CartState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as CartState;
    }
  } catch {
    // ignore parse errors
  }
  return { items: [], restaurantId: null, restaurantName: null };
}

// ─── Context ─────────────────────────────────────────────────────────────────

interface CartContextValue {
  state: CartState;
  addItem: (item: CartItem) => void;
  removeItem: (dishId: number, specKey: string) => void;
  updateQuantity: (dishId: number, specKey: string, quantity: number) => void;
  clearCart: () => void;
  replaceCart: (item: CartItem) => void;
  getItemCount: () => number;
  getTotalPrice: () => number;
  getItemQuantity: (dishId: number, specKey: string) => number;
}

const CartContext = createContext<CartContextValue | null>(null);

// ─── Provider ────────────────────────────────────────────────────────────────

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, loadFromStorage);

  // 持久化到 localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const addItem = (item: CartItem) =>
    dispatch({ type: "ADD_ITEM", payload: item });

  const removeItem = (dishId: number, specKey: string) =>
    dispatch({ type: "REMOVE_ITEM", payload: { dishId, specKey } });

  const updateQuantity = (dishId: number, specKey: string, quantity: number) =>
    dispatch({ type: "UPDATE_QUANTITY", payload: { dishId, specKey, quantity } });

  const clearCart = () => dispatch({ type: "CLEAR_CART" });

  const replaceCart = (item: CartItem) =>
    dispatch({ type: "REPLACE_CART", payload: item });

  const getItemCount = () =>
    state.items.reduce((sum, item) => sum + item.quantity, 0);

  const getTotalPrice = () =>
    state.items.reduce((sum, item) => sum + item.totalPrice * item.quantity, 0);

  const getItemQuantity = (dishId: number, specKey: string) => {
    const found = state.items.find(
      (i) => i.dishId === dishId && i.specKey === specKey
    );
    return found?.quantity ?? 0;
  };

  return (
    <CartContext.Provider
      value={{
        state,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        replaceCart,
        getItemCount,
        getTotalPrice,
        getItemQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
