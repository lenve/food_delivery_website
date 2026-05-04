import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Clock, MapPin, Phone, User } from "lucide-react";
import { OrderDetail, ORDER_STATUS_LABEL } from "../types";
import { getOrder, cancelOrder } from "../services/orderService";
import { getTokenForOrder } from "../components/CheckoutModal";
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

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const orderId = Number(id);
  const token = getTokenForOrder(orderId);

  const fetchDetail = useCallback(async () => {
    if (!token) return;
    try {
      const data = await getOrder(orderId, token);
      setDetail(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败");
    }
  }, [orderId, token]);

  // 初次加载
  useEffect(() => {
    if (!token) {
      setError("无法找到该订单的访问凭证，请检查是否在当前设备下单");
      setLoading(false);
      return;
    }
    fetchDetail().finally(() => setLoading(false));
  }, [fetchDetail, token]);

  // 10 秒轮询（终止状态时停止）
  useEffect(() => {
    if (!token) return;
    if (detail?.order.status === "DELIVERED" || detail?.order.status === "CANCELLED") return;

    const timer = window.setInterval(fetchDetail, 10_000);
    return () => window.clearInterval(timer);
  }, [fetchDetail, token, detail?.order.status]);

  async function handleCancel() {
    if (!token || !detail) return;
    setCancelling(true);
    try {
      await cancelOrder(orderId, token);
      await fetchDetail();
    } catch (err) {
      setError(err instanceof Error ? err.message : "取消失败");
    } finally {
      setCancelling(false);
    }
  }

  const canCancel =
    detail?.order.status === "PENDING" || detail?.order.status === "ACCEPTED";

  return (
    <Layout>
      <div className="mb-4">
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
        >
          <ArrowLeft size={16} /> 我的订单
        </Link>
      </div>

      {loading && <LoadingSpinner />}
      {!loading && error && <ErrorMessage message={error} />}

      {!loading && !error && detail && (
        <div className="space-y-4">
          {/* 状态卡片 */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">订单号 #{detail.order.id}</p>
                <h1 className="text-xl font-bold text-slate-900 mt-1">
                  {ORDER_STATUS_LABEL[detail.order.status]}
                </h1>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_COLOR[detail.order.status] ?? "bg-slate-100 text-slate-500"}`}
              >
                {ORDER_STATUS_LABEL[detail.order.status]}
              </span>
            </div>

            {canCancel && (
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="mt-4 w-full border border-red-300 text-red-500 hover:bg-red-50 disabled:opacity-50 py-2 rounded-xl text-sm font-medium transition-colors"
              >
                {cancelling ? "取消中..." : "取消订单"}
              </button>
            )}
          </div>

          {/* 状态时间线 */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Clock size={16} className="text-slate-400" />
              订单进度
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
                    {log.note && (
                      <p className="text-xs text-slate-400">{log.note}</p>
                    )}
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
                    <p className="text-slate-900">¥{item.unitPrice.toFixed(2)} × {item.quantity}</p>
                    <p className="text-slate-500">¥{(item.unitPrice * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))}
              <div className="pt-3 border-t border-slate-100 flex justify-between font-semibold">
                <span>合计</span>
                <span className="text-orange-500">¥{detail.order.totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
