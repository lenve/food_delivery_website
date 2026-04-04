import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Star, Clock, MapPin, Phone } from "lucide-react";
import { RestaurantDetail } from "../types";
import { getMerchantDetail } from "../services/merchantService";
import Layout from "../components/Layout";
import MenuSection from "../components/MenuSection";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

export default function MerchantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [restaurant, setRestaurant] = useState<RestaurantDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("");

  useEffect(() => {
    if (!id) return;

    async function fetchDetail() {
      setLoading(true);
      setError(null);
      try {
        const data = await getMerchantDetail(Number(id));
        setRestaurant(data);
        if (data.menu.length > 0) {
          setActiveCategory(data.menu[0].category);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "加载失败，请稍后重试");
      } finally {
        setLoading(false);
      }
    }

    fetchDetail();
  }, [id]);

  function scrollToCategory(category: string) {
    setActiveCategory(category);
    const el = document.getElementById(`category-${category}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  useEffect(() => {
    if (!restaurant) return;

    function onScroll() {
      const categories = restaurant!.menu.map((c) => c.category);
      for (let i = categories.length - 1; i >= 0; i--) {
        const el = document.getElementById(`category-${categories[i]}`);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 120) {
            setActiveCategory(categories[i]);
            return;
          }
        }
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [restaurant]);

  return (
    <Layout>
      {loading && <LoadingSpinner />}

      {!loading && error && <ErrorMessage message={error} />}

      {!loading && !error && restaurant && (
        <div>
          {/* 商家 Hero Banner */}
          <div className="rounded-2xl overflow-hidden border border-slate-100 mb-6">
            <div className="h-52 bg-slate-100 overflow-hidden">
              <img
                src={restaurant.logoUrl}
                alt={restaurant.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
            <div className="p-5 bg-white">
              <h1 className="text-2xl font-bold text-slate-900">
                {restaurant.name}
              </h1>

              {/* 评分 + 配送信息 */}
              <div className="flex flex-wrap items-center gap-4 mt-3">
                <div className="flex items-center gap-1.5">
                  <Star size={16} className="text-orange-400" fill="currentColor" />
                  <span className="text-sm font-bold text-slate-800">
                    {restaurant.rating.toFixed(1)}
                  </span>
                </div>
                <span className="w-px h-4 bg-slate-200" />
                <div className="flex items-center gap-1.5 text-sm text-slate-500">
                  <Clock size={16} className="text-slate-400" />
                  预计 {restaurant.deliveryTime} 分钟送达
                </div>
                <span className="w-px h-4 bg-slate-200" />
                <span className="text-sm text-slate-500">
                  ¥{restaurant.minOrderPrice} 起送
                </span>
              </div>

              {/* 地址 / 电话 / 营业时间 */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="flex items-start gap-2 text-sm text-slate-500">
                  <MapPin size={16} className="text-slate-400 mt-0.5 flex-shrink-0" />
                  <span className="truncate">{restaurant.address}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Phone size={16} className="text-slate-400 flex-shrink-0" />
                  <span>{restaurant.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Clock size={16} className="text-slate-400 flex-shrink-0" />
                  <span>{restaurant.businessHours}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 菜单区域：左侧分类导航 + 右侧菜品 */}
          {restaurant.menu.length === 0 ? (
            <div className="text-center py-16 text-slate-400">暂无菜品</div>
          ) : (
            <div className="flex gap-6 items-start">
              {/* 左侧分类导航 — sticky */}
              <div className="hidden md:block w-40 flex-shrink-0 sticky top-[80px]">
                <nav className="bg-white rounded-2xl border border-slate-100 p-2 space-y-0.5">
                  {restaurant.menu.map((cat) => (
                    <button
                      key={cat.category}
                      onClick={() => scrollToCategory(cat.category)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all duration-150 cursor-pointer ${
                        activeCategory === cat.category
                          ? "bg-orange-50 text-orange-600 font-semibold"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      {cat.category}
                      <span
                        className={`ml-1.5 text-xs ${
                          activeCategory === cat.category
                            ? "text-orange-400"
                            : "text-slate-400"
                        }`}
                      >
                        {cat.items.length}
                      </span>
                    </button>
                  ))}
                </nav>
              </div>

              {/* 右侧菜品列表 */}
              <div className="flex-1 min-w-0 bg-white rounded-2xl border border-slate-100 p-5 space-y-8">
                {restaurant.menu.map((category) => (
                  <MenuSection
                    key={category.category}
                    menuCategory={category}
                    restaurantId={restaurant.id}
                    restaurantName={restaurant.name}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}
