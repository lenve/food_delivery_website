import { useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import { Restaurant } from "../types";
import { getMerchants } from "../services/merchantService";
import Layout from "../components/Layout";
import SearchBar from "../components/SearchBar";
import MerchantCard from "../components/MerchantCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

export default function MerchantsPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  async function fetchMerchants(searchValue: string) {
    setLoading(true);
    setError(null);
    try {
      const data = await getMerchants(searchValue || undefined);
      setRestaurants(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMerchants("");
  }, []);

  function handleSearch(value: string) {
    setSearch(value);
    fetchMerchants(value);
  }

  return (
    <Layout>
      {/* Hero 搜索区域 */}
      <div className="text-center pt-10 pb-12">
        <p className="text-xs font-semibold text-orange-500 tracking-widest uppercase mb-3">
          附近美食
        </p>
        <h1 className="text-3xl font-bold text-slate-900 mb-2 leading-tight">
          想吃什么，
          <span className="text-orange-500">快速找到</span>
        </h1>
        <p className="text-slate-400 text-sm mb-8">
          搜索商家名称或菜品，发现周边好味道
        </p>
        <div className="max-w-lg mx-auto">
          <SearchBar initialValue={search} onSearch={handleSearch} />
        </div>
      </div>

      {/* 内容区 */}
      {loading && <LoadingSpinner />}

      {!loading && error && (
        <ErrorMessage
          message={error}
          onRetry={() => fetchMerchants(search)}
        />
      )}

      {!loading && !error && restaurants.length === 0 && (
        <div className="flex flex-col items-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-4">
            <Building2 size={32} className="text-slate-300" />
          </div>
          <p className="text-slate-700 font-medium text-base">
            {search ? `未找到与"${search}"相关的商家` : "暂无商家"}
          </p>
          <p className="text-slate-400 text-sm mt-1">
            {search ? "换个关键词试试看" : "稍后再来逛逛"}
          </p>
        </div>
      )}

      {!loading && !error && restaurants.length > 0 && (
        <>
          {/* 结果数量提示 */}
          <div className="flex items-center justify-between mb-5">
            <p className="text-sm text-slate-500">
              {search ? (
                <>
                  搜索{" "}
                  <span className="font-semibold text-slate-900">
                    &quot;{search}&quot;
                  </span>{" "}
                  的结果
                </>
              ) : (
                "全部商家"
              )}
            </p>
            <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
              共 {restaurants.length} 家
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {restaurants.map((r) => (
              <MerchantCard key={r.id} restaurant={r} />
            ))}
          </div>
        </>
      )}
    </Layout>
  );
}
