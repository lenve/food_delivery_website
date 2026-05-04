import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { CartState } from "../types/cart";
import { placeOrder } from "../services/orderService";

interface CheckoutModalProps {
  cart: CartState;
  onClose: () => void;
  onSuccess: () => void;
}

const MY_ORDERS_KEY = "my_orders";

interface StoredOrder {
  orderId: number;
  token: string;
  restaurantName: string;
  createdAt: string;
}

export function saveOrderToStorage(orderId: number, token: string, restaurantName: string): void {
  let orders: StoredOrder[] = [];
  try {
    const raw = localStorage.getItem(MY_ORDERS_KEY);
    if (raw) orders = JSON.parse(raw) as StoredOrder[];
  } catch {
    // ignore
  }
  orders.unshift({ orderId, token, restaurantName, createdAt: new Date().toISOString() });
  localStorage.setItem(MY_ORDERS_KEY, JSON.stringify(orders));
}

export function getStoredOrders(): StoredOrder[] {
  try {
    const raw = localStorage.getItem(MY_ORDERS_KEY);
    if (raw) return JSON.parse(raw) as StoredOrder[];
  } catch {
    // ignore
  }
  return [];
}

export function getTokenForOrder(orderId: number): string | null {
  const orders = getStoredOrders();
  return orders.find((o) => o.orderId === orderId)?.token ?? null;
}

export default function CheckoutModal({ cart, onClose, onSuccess }: CheckoutModalProps) {
  const navigate = useNavigate();
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim() || !deliveryAddress.trim()) {
      setError("请填写所有必填项");
      return;
    }
    if (!cart.restaurantId) {
      setError("购物车异常，请重试");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const result = await placeOrder({
        restaurantId: cart.restaurantId,
        items: cart.items.map((item) => ({
          menuItemId: item.dishId,
          itemName: item.dishName,
          unitPrice: item.totalPrice,
          quantity: item.quantity,
          specSummary: item.selectedSpecs.length > 0
            ? item.selectedSpecs.map((s) => s.optionName).join(" / ")
            : null,
        })),
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim(),
        deliveryAddress: deliveryAddress.trim(),
      });

      saveOrderToStorage(result.orderId, result.token, cart.restaurantName ?? "");
      onSuccess();
      navigate(`/order/${result.orderId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "下单失败，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  }

  const totalPrice = cart.items.reduce(
    (sum, item) => sum + item.totalPrice * item.quantity,
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">确认订单</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* 订单摘要 */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100">
          <p className="text-sm text-slate-500 mb-2">{cart.restaurantName}</p>
          <div className="space-y-1">
            {cart.items.map((item) => (
              <div key={`${item.dishId}-${item.specKey}`} className="flex justify-between text-sm">
                <span className="text-slate-700">
                  {item.dishName}
                  {item.selectedSpecs.length > 0 && (
                    <span className="text-slate-400 ml-1">({item.selectedSpecs.map((s) => s.optionName).join(" / ")})</span>
                  )}
                  <span className="text-slate-400"> ×{item.quantity}</span>
                </span>
                <span className="text-slate-900">¥{(item.totalPrice * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-200">
            <span className="font-semibold text-slate-900">合计</span>
            <span className="font-bold text-orange-500 text-lg">¥{totalPrice.toFixed(2)}</span>
          </div>
        </div>

        {/* 表单 */}
        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              联系人姓名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="请输入姓名"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              联系电话 <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="请输入手机号"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              收货地址 <span className="text-red-500">*</span>
            </label>
            <textarea
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="请输入详细收货地址"
              rows={2}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent resize-none"
            />
          </div>

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-3 rounded-xl transition-colors"
          >
            {submitting ? "提交中..." : "确认下单"}
          </button>
        </form>
      </div>
    </div>
  );
}
