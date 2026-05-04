import { useState } from "react";
import { ShoppingCart, X, Plus, Minus, Trash2 } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import CheckoutModal from "./CheckoutModal";

export default function CartBar() {
  const { state, getItemCount, getTotalPrice, updateQuantity, clearCart } = useCart();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  const itemCount = getItemCount();
  const totalPrice = getTotalPrice();

  // 在菜品详情页时，CartBar 需要显示在底部「加入购物车」按钮之上
  const isDishPage = /^\/dish\//.test(location.pathname);
  const bottomClass = isDishPage ? "bottom-20" : "bottom-4";

  if (itemCount === 0) return null;

  function handleClearCart() {
    clearCart();
    setShowClearConfirm(false);
    setDrawerOpen(false);
  }

  return (
    <>
      {/* 底部购物车栏 */}
      <div className={`fixed ${bottomClass} left-4 right-4 z-50 max-w-2xl mx-auto`}>
        <button
          onClick={() => setDrawerOpen(true)}
          className="w-full flex items-center gap-3 bg-slate-900 hover:bg-slate-800 text-white px-5 py-3.5 rounded-2xl shadow-2xl transition-colors"
          data-testid="cart-bar"
        >
          {/* 购物车图标 + 数量角标 */}
          <div className="relative">
            <ShoppingCart size={22} />
            <span
              className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full"
              data-testid="cart-count-badge"
            >
              {itemCount > 99 ? "99+" : itemCount}
            </span>
          </div>

          <span className="flex-1 text-left text-sm font-medium">
            {state.restaurantName}
          </span>

          <span className="text-orange-400 font-bold text-base" data-testid="cart-total-price">
            ¥{totalPrice.toFixed(2)}
          </span>
        </button>
      </div>

      {/* 抽屉遮罩 */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* 购物车抽屉 */}
      {drawerOpen && (
        <div
          className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl shadow-2xl max-h-[75vh] flex flex-col"
          data-testid="cart-drawer"
        >
          {/* 抽屉标题栏 */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div>
              <h2 className="font-bold text-slate-900 text-base">购物车</h2>
              {state.restaurantName && (
                <p className="text-xs text-slate-400 mt-0.5">{state.restaurantName}</p>
              )}
            </div>
            <button
              onClick={() => setDrawerOpen(false)}
              className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-slate-500"
              data-testid="close-drawer-btn"
            >
              <X size={18} />
            </button>
          </div>

          {/* 菜品列表 */}
          <div className="flex-1 overflow-y-auto px-5 py-2">
            {state.items.map((item) => (
              <div
                key={`${item.dishId}-${item.specKey}`}
                className="flex items-center gap-3 py-3.5 border-b border-slate-50 last:border-0"
                data-testid="cart-item"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 text-sm leading-tight truncate">
                    {item.dishName}
                  </p>
                  {item.selectedSpecs.length > 0 && (
                    <p className="text-xs text-slate-400 mt-0.5 truncate">
                      {item.selectedSpecs.map((s) => s.optionName).join(" · ")}
                    </p>
                  )}
                  <p className="text-sm font-semibold text-orange-500 mt-1">
                    ¥{item.totalPrice.toFixed(2)}
                  </p>
                </div>

                {/* 数量控制 */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() =>
                      updateQuantity(item.dishId, item.specKey, item.quantity - 1)
                    }
                    className="w-7 h-7 flex items-center justify-center rounded-full bg-orange-50 hover:bg-orange-100 text-orange-500 transition-colors"
                    data-testid="decrease-qty-btn"
                  >
                    <Minus size={14} />
                  </button>
                  <span
                    className="w-5 text-center text-sm font-semibold text-slate-900"
                    data-testid="item-quantity"
                  >
                    {item.quantity}
                  </span>
                  <button
                    onClick={() =>
                      updateQuantity(item.dishId, item.specKey, item.quantity + 1)
                    }
                    className="w-7 h-7 flex items-center justify-center rounded-full bg-orange-500 hover:bg-orange-600 text-white transition-colors"
                    data-testid="increase-qty-btn"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* 抽屉底部：总价 + 去结算 + 清空 */}
          <div className="px-5 py-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-slate-500 text-sm">合计</span>
              <span className="text-xl font-bold text-orange-500" data-testid="drawer-total-price">
                ¥{totalPrice.toFixed(2)}
              </span>
            </div>

            <button
              onClick={() => { setDrawerOpen(false); setShowCheckout(true); }}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl mb-2 transition-colors"
              data-testid="checkout-btn"
            >
              去结算
            </button>

            {showClearConfirm ? (
              <div className="flex gap-3">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-medium text-sm hover:bg-slate-50 transition-colors"
                  data-testid="cancel-clear-btn"
                >
                  取消
                </button>
                <button
                  onClick={handleClearCart}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium text-sm transition-colors"
                  data-testid="confirm-clear-btn"
                >
                  确认清空
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium text-sm transition-colors"
                data-testid="clear-cart-btn"
              >
                <Trash2 size={15} />
                清空购物车
              </button>
            )}
          </div>
        </div>
      )}

      {/* 结算弹窗 */}
      {showCheckout && (
        <CheckoutModal
          cart={state}
          onClose={() => setShowCheckout(false)}
          onSuccess={() => { clearCart(); setShowCheckout(false); }}
        />
      )}
    </>
  );
}
