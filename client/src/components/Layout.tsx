import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Utensils, ShoppingBag, Settings } from "lucide-react";
import CartBar from "./CartBar";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 group cursor-pointer"
          >
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center group-hover:bg-orange-600 transition-colors duration-200">
              <Utensils size={16} className="text-white" />
            </div>
            <span className="text-lg font-semibold text-slate-900 tracking-tight">
              外卖平台
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              to="/orders"
              className={`flex items-center gap-1.5 text-sm transition-colors duration-200 cursor-pointer ${
                location.pathname.startsWith("/order")
                  ? "text-orange-500 font-medium"
                  : "text-slate-500 hover:text-orange-500"
              }`}
            >
              <ShoppingBag size={16} />
              我的订单
            </Link>
            <Link
              to="/admin"
              className={`flex items-center gap-1.5 text-sm transition-colors duration-200 cursor-pointer ${
                location.pathname.startsWith("/admin")
                  ? "text-orange-500 font-medium"
                  : "text-slate-500 hover:text-orange-500"
              }`}
            >
              <Settings size={16} />
              管理端
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>

      <CartBar />
    </div>
  );
}
