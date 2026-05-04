import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Clock, MapPin, Phone, User } from "lucide-react";
import { AdminOrderDetail, ORDER_STATUS_LABEL, OrderStatus } from "../types";
import { getAdminOrder, advanceOrderStatus } from "../services/orderService";
import Layout from "../components/Layout";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

const STATUS_COLOR: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  ACCEPTED: "bg-blue-100 text-blue-700",
  DELIVERING: "bg-orange-100 text-orange-700",
  DELIVERED: "bg-green-100 text-green-700",
  CANCELLED: "bg-slate-100 text-slate-500",
};

// 管理端操作按钮配置
const ADMIN_ACTIONS: Partial<Record<OrderStatus, { label: string; next: OrderStatus; danger?: boolean }[]>> = {
  PENDING: [
    { label: "接单", next: "ACCEPTED" },
    { label: "取消订单", next: "CANCELLED", danger: true },
  ],
  ACCEPTED: [
    { label: "开始配送", next: "DELIVERING" },
    { label: "取消订单", next: "CANCELLED", danger: true },
  ],
  DELIVERING: [
    { label: "确认送达", next: "DELIVERED" },
    { label: "取消订单", next: "CANCELLED", danger: true },
  ],
};

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<AdminOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const orderId = Number(id);

  const fetchDetail = useCallback(async () => {
    try {
      const data = await getAdminOrder(orderId);
      setDetail(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败");
    }
  }, [orderId]);

  useEffect(() => {
    fetchDetail().finally(() => setLoading(false));
  }, [fetchDetail]);

  async function handleAction(nextStatus: OrderStatus) {
    setActionLoading(true);
    setError(null);
    try {
      await advanceOrderStatus(orderId, nextStatus);
      await fetchDetail();
    } catch (err) {
      setError(err instanceof Error ? err.message : "操作失败");
    } finally {
      setActionLoading(false);
    }
  }

  const actions = detail ? ADMIN_ACTIONS[detail.order.status] ?? [] : [];

  return (
    <Layout>
      <div className="mb-4">
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
        >
          <ArrowLeft size={16} /> 订单管理
        </Link>
      </div>

      {loading && <LoadingSpinner />}
      {!loading && error && <ErrorMessage message={error} />}

      {!loading && detail && (
        <div className="space-y-4">
          {/* 状态卡片 + 操作按钮 */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-slate-400">订单号 #{detail.order.id}</p>
                <h1 className="text-xl font-bold text-slate-900 mt-1">
                  {detail.order.restaurantName}
                </h1>
              </div>
              <span
                data-testid="order-status-badge"
                className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_COLOR[detail.order.status] ?? "bg-slate-100 text-slate-500"}`}
              >
                {ORDER_STATUS_LABEL[detail.order.status]}
              </span>
            </div>

            {/* 操作按钮（终止状态时为空） */}
            {actions.length > 0 && (
              <div className="flex gap-3">
                {actions.map((action) => (
                  <button
                    key={action.next}
                    onClick={() => handleAction(action.next)}
                    disabled={actionLoading}
                    className={`flex-1 py-2.5 rounded-xl font-medium text-sm transition-colors disabled:opacity-50 ${
                      action.danger
                        ? "border border-red-300 text-red-500 hover:bg-red-50"
                        : "bg-orange-500 hover:bg-orange-600 text-white"
                    }`}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}

            {error && (
              <p className="mt-3 text-sm text-red-500">{error}</p>
            )}
          </div>

          {/* 状态时间线 */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Clock size={16} className="text-slate-400" />
              状态历史
            </h2>
            <div className="space-y-3">
              {detail.statusLogs.map((log, i) => (
                <div key={log.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0 ${
                        i === detail.statusLogs.length - 1
                          ? "bg-orange-500"
                          : "bg-slate-300"
                      }`}
                    />
                    {i < detail.statusLogs.length - 1 && (
                      <div className="w-px flex-1 bg-slate-200 mt-1" />
                    )}
                  </div>
                  <div className="pb-3">
                    <p className="text-sm font-medium text-slate-900">
                      {ORDER_STATUS_LABEL[log.toStatus]}
                    </p>
                    {log.note && <p className="text-xs text-slate-400">{log.note}</p>}
                    <p className="text-xs text-slate-400 mt-0.5">
                      {new Date(log.changedAt).toLocaleString("zh-CN")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 联系信息 */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h2 className="font-semibold text-slate-900 mb-3">配送信息</h2>
            <div className="space-y-2 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <User size={15} className="text-slate-400" />
                {detail.order.contactName}
              </div>
              <div className="flex items-center gap-2">
                <Phone size={15} className="text-slate-400" />
                {detail.order.contactPhone}
              </div>
              <div className="flex items-start gap-2">
                <MapPin size={15} className="text-slate-400 mt-0.5 flex-shrink-0" />
                {detail.order.deliveryAddress}
              </div>
            </div>
          </div>

          {/* 订单商品 */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h2 className="font-semibold text-slate-900 mb-3">订单商品</h2>
            <div className="space-y-3">
              {detail.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <div>
                    <p className="text-slate-900">{item.itemName}</p>
                    {item.specSummary && (
                      <p className="text-xs text-slate-400">{item.specSummary}</p>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0 ml-4">
                    <p className="text-slate-900">
                      ¥{item.unitPrice.toFixed(2)} × {item.quantity}
                    </p>
                    <p className="text-slate-500">
                      ¥{(item.unitPrice * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
              <div className="pt-3 border-t border-slate-100 flex justify-between font-semibold">
                <span>合计</span>
                <span className="text-orange-500">
                  ¥{detail.order.totalPrice.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
