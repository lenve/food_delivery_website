import { BrowserRouter, Route, Routes } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import MerchantsPage from "./pages/MerchantsPage";
import MerchantDetailPage from "./pages/MerchantDetailPage";
import DishDetailPage from "./pages/DishDetailPage";
import OrderDetailPage from "./pages/OrderDetailPage";
import MyOrdersPage from "./pages/MyOrdersPage";
import AdminOrdersPage from "./pages/AdminOrdersPage";
import AdminOrderDetailPage from "./pages/AdminOrderDetailPage";

function App() {
  return (
    <CartProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MerchantsPage />} />
        <Route path="/merchant/:id" element={<MerchantDetailPage />} />
        <Route path="/dish/:id" element={<DishDetailPage />} />
        <Route path="/order/:id" element={<OrderDetailPage />} />
        <Route path="/orders" element={<MyOrdersPage />} />
        <Route path="/admin" element={<AdminOrdersPage />} />
        <Route path="/admin/order/:id" element={<AdminOrderDetailPage />} />
        <Route
          path="*"
          element={
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
                <p className="text-gray-500">页面不存在</p>
              </div>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
    </CartProvider>
  );
}

export default App;
