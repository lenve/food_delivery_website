import { Link, useNavigate } from "react-router-dom";
import { UtensilsCrossed, Plus, Minus } from "lucide-react";
import type { MouseEvent } from "react";
import { MenuItem } from "../types";
import { useCart } from "../context/CartContext";

interface DishCardProps {
  dish: MenuItem;
  restaurantId: number;
  restaurantName: string;
}

export default function DishCard({ dish, restaurantId, restaurantName }: DishCardProps) {
  const { state: cartState, getItemQuantity, updateQuantity, addItem, replaceCart } = useCart();
  const navigate = useNavigate();

  // 无规格菜品的 specKey 固定为空字符串
  const specKey = "";
  const quantity = getItemQuantity(dish.id, specKey);

  function buildNoSpecItem() {
    return {
      dishId: dish.id,
      dishName: dish.name,
      restaurantId,
      restaurantName,
      basePrice: dish.price,
      totalPrice: dish.price,
      quantity: 1,
      selectedSpecs: [],
      specKey,
    };
  }

  function handleAdd(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    const item = buildNoSpecItem();

    if (
      cartState.restaurantId !== null &&
      cartState.restaurantId !== restaurantId
    ) {
      // 跨商家：先跳转详情页，由 DishDetailPage 处理确认框
      // （无规格菜品在详情页点击加入购物车触发确认）
      navigate(`/dish/${dish.id}`);
      return;
    }

    addItem(item);
  }

  function handleIncrease(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (
      cartState.restaurantId !== null &&
      cartState.restaurantId !== restaurantId
    ) {
      navigate(`/dish/${dish.id}`);
      return;
    }

    if (quantity > 0) {
      updateQuantity(dish.id, specKey, quantity + 1);
    } else {
      const item = buildNoSpecItem();
      if (
        cartState.restaurantId !== null &&
        cartState.restaurantId !== restaurantId
      ) {
        replaceCart(item);
      } else {
        addItem(item);
      }
    }
  }

  function handleDecrease(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    updateQuantity(dish.id, specKey, quantity - 1);
  }

  return (
    <Link to={`/dish/${dish.id}`} className="block group cursor-pointer">
      <div className="flex gap-4 py-3.5 px-3 rounded-2xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all duration-200">
        {/* 图片 */}
        <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100">
          {dish.imageUrl ? (
            <img
              src={dish.imageUrl}
              alt={dish.name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <UtensilsCrossed size={32} className="text-slate-300" />
            </div>
          )}
        </div>

        {/* 文字 */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <h4 className="font-semibold text-slate-900 text-sm truncate leading-snug">
              {dish.name}
            </h4>
            {dish.description && (
              <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                {dish.description}
              </p>
            )}
          </div>
          <p className="text-orange-500 font-bold text-sm mt-2">
            ¥{dish.price.toFixed(2)}
          </p>
        </div>

        {/* 右侧：数量控制 */}
        <div className="flex-shrink-0 self-end flex items-center gap-1.5 mb-1">
          {quantity > 0 ? (
            <>
              <button
                onClick={handleDecrease}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-orange-50 hover:bg-orange-100 text-orange-500 transition-colors"
                data-testid="dish-card-decrease-btn"
              >
                <Minus size={13} />
              </button>
              <span
                className="w-5 text-center text-sm font-bold text-slate-900"
                data-testid="dish-card-quantity"
              >
                {quantity}
              </span>
              <button
                onClick={handleIncrease}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-orange-500 hover:bg-orange-600 text-white transition-colors"
                data-testid="dish-card-increase-btn"
              >
                <Plus size={13} />
              </button>
            </>
          ) : (
            <button
              onClick={handleAdd}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-orange-500 hover:bg-orange-600 text-white shadow-sm transition-colors"
              data-testid="dish-card-add-btn"
            >
              <Plus size={16} />
            </button>
          )}
        </div>
      </div>
    </Link>
  );
}
