import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, ChevronRight } from "lucide-react";
import { Order, ORDER_STATUS_LABEL, OrderStatus } from "../types";
import { getOrder } from "../services/orderService";
import { getStoredOrders } from "../components/CheckoutModal";
import Layout from "../components/Layout";
import LoadingSpinner from "../components/LoadingSpinner";

interface StoredOrder {
  orderId: number;
  token: string;
  restaurantName: string;
  createdAt: string;
}

interface OrderSummary extends StoredOrder {
  order: Order | null;
  loadError: boolean;
}

const STATUS_COLOR: Record<string, string> = {
  PENDING: "text-yellow-600 bg-yellow-50",
  ACCEPTED: "text-blue-600 bg-blue-50",
  DELIVERING: "text-orange-600 bg-orange-50",
  DELIVERED: "text-green-600 bg-green-50",
  CANCELLED: "text-slate-500 bg-slate-100",
};

// 将 stored orders 映射为初始的 OrderSummary（order 字段为 null）
function buildInitialSummaries(stored: StoredOrder[]): OrderSummary[] {
  return stored.map((s) => ({ ...s, order: null, loadError: false }));
}

export default function MyOrdersPage() {
  const storedOrders = getStoredOrders() as StoredOrder[];
  const [summaries, setSummaries] = useState<OrderSummary[]>(
    () => buildInitialSummaries(storedOrders)
  );
  const [fetchDone, setFetchDone] = useState(storedOrders.length === 0);

  useEffect(() => {
    if (storedOrders.length === 0) return;

    Promise.all(
      storedOrders.map(async (s): Promise<OrderSummary> => {
        try {
          const detail = await getOrder(s.orderId, s.token);
          return { ...s, order: detail.order, loadError: false };
        } catch {
          return { ...s, order: null, loadError: true };
        }
      })
    ).then((results) => {
      setSummaries(results);
      setFetchDone(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loading = !fetchDone;

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <ShoppingBag size={22} className="text-orange-500" />
          我的订单
        </h1>
      </div>

      {loading && <LoadingSpinner />}

      {!loading && summaries.length === 0 && (
        <div className="text-center py-20 text-slate-400">
          <ShoppingBag size={48} className="mx-auto mb-3 opacity-30" />
          <p>暂无订单记录</p>
          <Link
            to="/"
            className="mt-4 inline-block text-sm text-orange-500 hover:text-orange-600"
          >
            去浏览商家
          </Link>
        </div>
      )}

      {!loading && summaries.length > 0 && (
        <div className="space-y-3">
          {summaries.map((s) => (
            <Link
              key={s.orderId}
              to={`/order/${s.orderId}`}
              className="block bg-white rounded-2xl border border-slate-100 p-4 hover:border-orange-200 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-slate-900 truncate">
                      {s.restaurantName}
                    </p>
                    {s.order && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${STATUS_COLOR[s.order.status] ?? "text-slate-500 bg-slate-100"}`}
                      >
                        {ORDER_STATUS_LABEL[s.order.status as OrderStatus]}
                      </span>
                    )}
                    {s.loadError && (
                      <span className="px-2 py-0.5 rounded-full text-xs text-slate-400 bg-slate-100 flex-shrink-0">
                        加载失败
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    订单号 #{s.orderId} · {new Date(s.createdAt).toLocaleDateString("zh-CN")}
                  </p>
                  {s.order && (
                    <p className="text-sm text-slate-600 mt-1">
                      合计 ¥{s.order.totalPrice.toFixed(2)}
                    </p>
                  )}
                </div>
                <ChevronRight size={16} className="text-slate-300 flex-shrink-0 ml-2" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
}
