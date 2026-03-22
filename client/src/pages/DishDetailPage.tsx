import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { UtensilsCrossed } from "lucide-react";
import { DishDetail, DishSpec } from "../types";
import { getDishDetail } from "../services/dishService";
import Layout from "../components/Layout";
import SpecSelector from "../components/SpecSelector";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

export default function DishDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [dish, setDish] = useState<DishDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSpecs, setSelectedSpecs] = useState<Record<string, DishSpec>>({});

  useEffect(() => {
    if (!id) return;

    async function fetchDetail() {
      setLoading(true);
      setError(null);
      try {
        const data = await getDishDetail(Number(id));
        setDish(data);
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

  const specNames = dish ? Object.keys(dish.specs) : [];
  const hasSpecs = specNames.length > 0;

  return (
    <Layout>
      {loading && <LoadingSpinner />}

      {!loading && error && <ErrorMessage message={error} />}

      {!loading && !error && dish && (
        <div className="max-w-2xl mx-auto">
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
    </Layout>
  );
}
