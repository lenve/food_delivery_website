import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { ShoppingCart, UtensilsCrossed, CheckCircle } from "lucide-react";
import { DishDetail, DishSpec } from "../types";
import type { CartItem, SelectedSpec } from "../types/cart";
import { getDishDetail } from "../services/dishService";
import { getMerchantDetail } from "../services/merchantService";
import { useCart } from "../context/CartContext";
import Layout from "../components/Layout";
import SpecSelector from "../components/SpecSelector";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

export default function DishDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [dish, setDish] = useState<DishDetail | null>(null);
  const [restaurantName, setRestaurantName] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSpecs, setSelectedSpecs] = useState<Record<string, DishSpec>>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingItem, setPendingItem] = useState<CartItem | null>(null);

  const { state: cartState, addItem, replaceCart } = useCart();

  useEffect(() => {
    if (!id) return;

    async function fetchDetail() {
      setLoading(true);
      setError(null);
      try {
        const data = await getDishDetail(Number(id));
        setDish(data);

        // 同时获取商家名称
        const merchant = await getMerchantDetail(data.restaurantId);
        setRestaurantName(merchant.name);

        const defaults: Record<string, DishSpec> = {};
        for (const [specName, options] of Object.entries(data.specs)) {
          if (options.length > 0) {
            defaults[specName] = options[0];
          }
        }
        setSelectedSpecs(defaults);
      } catch (err) {
        setError(err instanceof Error ? err.message : "加载失败，请稍后重试");
      } finally {
        setLoading(false);
      }
    }

    fetchDetail();
  }, [id]);

  function handleSelectSpec(specName: string, spec: DishSpec) {
    setSelectedSpecs((prev) => ({ ...prev, [specName]: spec }));
  }

  function calculatePrice(): number {
    if (!dish) return 0;
    const delta = Object.values(selectedSpecs).reduce(
      (sum, spec) => sum + spec.priceDelta,
      0
    );
    return dish.price + delta;
  }

  function buildSpecKey(): string {
    return Object.entries(selectedSpecs)
      .map(([, spec]) => spec.optionName)
      .join("-");
  }

  function buildCartItem(): CartItem | null {
    if (!dish) return null;
    const selectedSpecList: SelectedSpec[] = Object.entries(selectedSpecs).map(
      ([, spec]) => ({
        specName: spec.specName,
        optionName: spec.optionName,
        priceDelta: spec.priceDelta,
      })
    );
    return {
      dishId: dish.id,
      dishName: dish.name,
      restaurantId: dish.restaurantId,
      restaurantName,
      basePrice: dish.price,
      totalPrice: calculatePrice(),
      quantity: 1,
      selectedSpecs: selectedSpecList,
      specKey: buildSpecKey(),
    };
  }

  const triggerSuccess = useCallback(() => {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 1500);
  }, []);

  function handleAddToCart() {
    const item = buildCartItem();
    if (!item) return;

    // 购物车有其他商家菜品时弹确认
    if (
      cartState.restaurantId !== null &&
      cartState.restaurantId !== item.restaurantId
    ) {
      setPendingItem(item);
      setShowConfirm(true);
      return;
    }

    addItem(item);
    triggerSuccess();
  }

  function handleConfirmReplace() {
    if (!pendingItem) return;
    replaceCart(pendingItem);
    setPendingItem(null);
    setShowConfirm(false);
    triggerSuccess();
  }

  function handleCancelReplace() {
    setPendingItem(null);
    setShowConfirm(false);
  }

  const specNames = dish ? Object.keys(dish.specs) : [];
  const hasSpecs = specNames.length > 0;

  return (
    <Layout>
      {loading && <LoadingSpinner />}

      {!loading && error && <ErrorMessage message={error} />}

      {!loading && !error && dish && (
        <div className="max-w-2xl mx-auto pb-24">
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
            {/* 菜品图片 — 大 Hero */}
            <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
              {dish.imageUrl ? (
                <img
                  src={dish.imageUrl}
                  alt={dish.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3">
                  <UtensilsCrossed size={56} className="text-slate-300" strokeWidth={1} />
                  <span className="text-slate-400 text-sm">暂无图片</span>
                </div>
              )}
            </div>

            <div className="p-6">
              {/* 分类标签 + 菜品名 + 价格 */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <span className="inline-block text-xs font-semibold text-orange-500 bg-orange-50 px-2.5 py-1 rounded-full mb-2.5">
                    {dish.category}
                  </span>
                  <h1 className="text-2xl font-bold text-slate-900 leading-tight">
                    {dish.name}
                  </h1>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-3xl font-bold text-orange-500">
                    ¥{calculatePrice().toFixed(2)}
                  </p>
                  {hasSpecs && (
                    <p className="text-xs text-slate-400 mt-1">含规格差价</p>
                  )}
                </div>
              </div>

              {/* 描述 */}
              {dish.description && (
                <p className="text-slate-500 text-sm leading-relaxed mt-4 pb-5 border-b border-slate-100">
                  {dish.description}
                </p>
              )}

              {/* 规格选择 */}
              {hasSpecs && (
                <div className={`space-y-6 ${dish.description ? "mt-5" : "mt-4"}`}>
                  <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-orange-500 inline-block" />
                    选择规格
                  </h2>
                  {specNames.map((specName) => (
                    <SpecSelector
                      key={specName}
                      specName={specName}
                      options={dish.specs[specName]}
                      selectedOptionId={selectedSpecs[specName]?.id ?? null}
                      onSelect={(spec) => handleSelectSpec(specName, spec)}
                    />
                  ))}
                </div>
              )}

              {/* 价格明细 */}
              <div className="mt-6 pt-5 border-t border-slate-100">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  价格明细
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">基础价格</span>
                    <span className="font-medium text-slate-800">
                      ¥{dish.price.toFixed(2)}
                    </span>
                  </div>
                  {hasSpecs &&
                    Object.entries(selectedSpecs).map(([specName, spec]) => (
                      <div
                        key={specName}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-slate-400">
                          {specName}：{spec.optionName}
                        </span>
                        <span
                          className={`font-medium ${
                            spec.priceDelta > 0
                              ? "text-orange-500"
                              : spec.priceDelta < 0
                              ? "text-emerald-500"
                              : "text-slate-400"
                          }`}
                        >
                          {spec.priceDelta === 0
                            ? "—"
                            : spec.priceDelta > 0
                            ? `+¥${spec.priceDelta.toFixed(2)}`
                            : `-¥${Math.abs(spec.priceDelta).toFixed(2)}`}
                        </span>
                      </div>
                    ))}
                </div>

                {/* 合计 */}
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                  <span className="text-slate-700 font-semibold">合计</span>
                  <span className="text-2xl font-bold text-orange-500">
                    ¥{calculatePrice().toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 底部固定加入购物车按钮 */}
      {!loading && !error && dish && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-100 px-4 py-3 safe-area-inset-bottom">
          <div className="max-w-2xl mx-auto">
            <button
              onClick={handleAddToCart}
              className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-semibold py-3.5 rounded-xl transition-colors"
              data-testid="add-to-cart-btn"
            >
              <ShoppingCart size={20} />
              <span>加入购物车 · ¥{calculatePrice().toFixed(2)}</span>
            </button>
          </div>
        </div>
      )}

      {/* 成功提示 */}
      {showSuccess && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-slate-800 text-white text-sm px-4 py-2.5 rounded-full shadow-lg animate-fade-in">
          <CheckCircle size={16} className="text-emerald-400" />
          已加入购物车
        </div>
      )}

      {/* 跨商家确认对话框 */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full">
            <h3 className="text-base font-bold text-slate-900 mb-2">
              替换购物车？
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              购物车中有其他商家的菜品，是否清空并添加此菜品？
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleCancelReplace}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-medium text-sm hover:bg-slate-50 transition-colors"
                data-testid="confirm-cancel-btn"
              >
                取消
              </button>
              <button
                onClick={handleConfirmReplace}
                className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-medium text-sm transition-colors"
                data-testid="confirm-replace-btn"
              >
                清空并添加
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
