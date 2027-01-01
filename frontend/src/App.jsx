import { useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { Header, Footer, CartDrawer } from "./components/Storefront.jsx";
import {
  HomePage, ShopPage, ProductPage, CartPage, CheckoutPage, PaymentResultPage,
  OrdersPage, TrackOrderPage, StoryPage, QualityPage, ContactPage, PolicyPage, AdminLoginPage,
  AdminDashboardPage
} from "./pages/Pages.jsx";

const titles = {
  "/": "NIVA Dairy Co. — Purely Good. Simply Fresh.",
  "/shop": "Shop Fresh Paneer — NIVA Dairy Co.",
  "/story": "Our Story — NIVA Dairy Co.",
  "/quality": "Our Approach — NIVA Dairy Co.",
  "/contact": "Contact — NIVA Dairy Co.",
  "/orders": "Order History — NIVA Dairy Co."
};
const descriptions = {
  "/": "Meet NIVA Dairy Co. Explore fresh paneer concepts and thoughtfully imagined dairy moments for Chandigarh, Mohali and Tricity.",
  "/shop": "Explore NIVA Dairy Co. fresh paneer concepts in three considered pack sizes. Launch prices are clearly marked placeholders.",
  "/story": "Discover the idea and values behind NIVA Dairy Co.—Purely Good. Simply Fresh.",
  "/quality": "Read NIVA Dairy Co.'s transparent approach to sourcing, making, packaging and quality information.",
  "/contact": "Contact NIVA Dairy Co. with product questions, order support or a note for the team."
};

function AppLayout() {
  const location = useLocation();
  useEffect(() => {
    document.title = titles[location.pathname] || "NIVA Dairy Co.";
    const description = document.querySelector('meta[name="description"]');
    if (description && descriptions[location.pathname]) description.content = descriptions[location.pathname];
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  return <>
    <Header />
    <main>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/product/:slug" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/payment/:result/:orderId" element={<PaymentResultPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/track" element={<TrackOrderPage />} />
        <Route path="/story" element={<StoryPage />} />
        <Route path="/quality" element={<QualityPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/delivery" element={<PolicyPage kind="delivery" />} />
        <Route path="/returns" element={<PolicyPage kind="returns" />} />
        <Route path="/privacy" element={<PolicyPage kind="privacy" />} />
        <Route path="/terms" element={<PolicyPage kind="terms" />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <Footer />
    <CartDrawer />
  </>;
}

function NotFound() {
  return <section className="not-found"><span className="eyebrow">A LITTLE TURN IN THE ROAD</span><h1>This page isn’t here.</h1><p>Let’s find your way back to something good.</p><Link to="/" className="button button-primary">Back to home <ArrowRight size={16} /></Link></section>;
}

export default function App() {
  return <AppLayout />;
}
