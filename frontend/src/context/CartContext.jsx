import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { commerce } from "../data/products.js";
import { useCatalog } from "./CatalogContext.jsx";
import { api } from "../lib/api.js";

const CartContext = createContext(null);
const STORAGE_KEY = "niva-cart-v1";

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((line) => typeof line.id === "string" && line.id.length > 0 && Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= 50);
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const products = useCatalog();
  const [lines, setLines] = useState(readCart);
  const [coupon, setCoupon] = useState("");
  const [couponPercent, setCouponPercent] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)), [lines]);

  const add = (product, quantity = 1, openDrawer = true) => {
    setLines((current) => {
      const existing = current.find((line) => line.id === product.id);
      return existing
        ? current.map((line) => line.id === product.id ? { ...line, quantity: Math.min(50, line.quantity + quantity) } : line)
        : [...current, { id: product.id, quantity: Math.max(1, Math.min(50, quantity)) }];
    });
    if (openDrawer) setDrawerOpen(true);
  };
  const remove = (id) => setLines((current) => current.filter((line) => line.id !== id));
  const updateQuantity = (id, quantity) => {
    const safeQuantity = Math.max(0, Math.min(50, Number(quantity) || 0));
    if (safeQuantity === 0) return remove(id);
    setLines((current) => current.map((line) => line.id === id ? { ...line, quantity: safeQuantity } : line));
  };
  const clear = () => { setLines([]); setCoupon(""); setCouponPercent(0); };

  const items = lines.flatMap((line) => {
    const product = products.find((entry) => entry.id === line.id);
    return product ? [{ ...product, quantity: line.quantity }] : [];
  });
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const percentage = commerce.demoCoupons[coupon] || 0;
  const discount = Math.round(subtotal * (couponPercent || percentage) / 100);
  const deliveryFee = subtotal === 0 || subtotal >= commerce.freeDeliveryThreshold ? 0 : commerce.deliveryFee;
  const total = subtotal - discount + deliveryFee;
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const applyCoupon = async (value) => {
    const code = String(value).trim().toUpperCase();
    if (!code) { setCoupon(""); setCouponPercent(0); return { valid: false, message: "Enter a coupon code." }; }
    try {
      const validated = await api("/coupons/validate", { method: "POST", body: JSON.stringify({ code }) });
      setCoupon(validated.code);
      setCouponPercent(validated.percent);
      return { valid: true, message: `${code} applied — ${validated.percent}% off.` };
    } catch (error) {
      setCoupon("");
      setCouponPercent(0);
      return { valid: false, message: error.message };
    }
  };

  const value = useMemo(() => ({
    lines, items, subtotal, discount, deliveryFee, total, count, coupon, drawerOpen,
    setDrawerOpen, add, remove, updateQuantity, clear, applyCoupon
  }), [lines, items, subtotal, discount, deliveryFee, total, count, coupon, drawerOpen, couponPercent]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
};
