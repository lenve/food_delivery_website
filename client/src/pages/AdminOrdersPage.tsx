import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Settings, ChevronRight } from "lucide-react";
import { AdminOrder, ORDER_STATUS_LABEL, OrderStatus } from "../types";
import { getAdminOrders } from "../services/orderService";
import Layout from "../components/Layout";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

const ALL_STATUSES: (OrderStatus | "ALL")[] = [
  "ALL",
  "PENDING",
  "ACCEPTED",
  "DELIVERING",
  "DELIVERED",
  "CANCELLED",
];

const STATUS_FILTER_LABEL: Record<string, string> = {
  ALL: "全部",
  ...ORDER_STATUS_LABEL,
};

const STATUS_COLOR: Record<string, string> = {
  PENDING: "text-yellow-600 bg-yellow-50",
  ACCEPTED: "text-blue-600 bg-blue-50",
  DELIVERING: "text-orange-600 bg-orange-50",
  DELIVERED: "text-green-600 bg-green-50",
  CANCELLED: "text-slate-500 bg-slate-100",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<OrderStatus | "ALL">("ALL");

  useEffect(() => {
    async function fetchOrders() {
      setLoading(true);
      setError(null);
      try {
        const data = await getAdminOrders(filter === "ALL" ? undefined : filter);
        setOrders(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "加载失败");
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, [filter]);

  return (
    <Layout>
      <div className="mb-6 flex items-center gap-3">
        <Settings size={22} className="text-slate-500" />
        <h1 className="text-2xl font-bold text-slate-900">订单管理</h1>
      </div>

      {/* 状态筛选 Tab */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {ALL_STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              filter === s
                ? "bg-orange-500 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {STATUS_FILTER_LABEL[s]}
          </button>
        ))}
      </div>

      {loading && <LoadingSpinner />}
      {!loading && error && <ErrorMessage message={error} />}

      {!loading && !error && orders.length === 0 && (
        <div className="text-center py-20 text-slate-400">
          <p>暂无订单</p>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/admin/order/${order.id}`}
              className="block bg-white rounded-2xl border border-slate-100 p-4 hover:border-orange-200 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-slate-900 truncate">
                      {order.restaurantName}
                    </p>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${STATUS_COLOR[order.status] ?? "text-slate-500 bg-slate-100"}`}
                    >
                      {ORDER_STATUS_LABEL[order.status]}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    订单 #{order.id} · {order.contactName} · {order.contactPhone}
                  </p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-sm text-slate-600">
                      ¥{order.totalPrice.toFixed(2)}
                    </p>
                    <p className="text-xs text-slate-400">
                      {new Date(order.createdAt).toLocaleString("zh-CN")}
                    </p>
                  </div>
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
