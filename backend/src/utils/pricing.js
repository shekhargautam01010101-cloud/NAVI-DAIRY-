import { createRequire } from "node:module";
import { catalog } from "./catalog.js";

const require = createRequire(import.meta.url);
const commerce = require("../../../shared/commerce.json");
export const DELIVERY_FEE = commerce.deliveryFee;
export const FREE_DELIVERY_THRESHOLD = commerce.freeDeliveryThreshold;
export const DEMO_COUPONS = Object.freeze(commerce.demoCoupons);

export function calculateOrder(lines, couponCode = "", sourceCatalog = catalog, couponPercent = null) {
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > 30) {
    throw new Error("Add at least one product to your order.");
  }

  const items = lines.map((line) => {
    const product = sourceCatalog.find((entry) => (entry.id || entry.productId) === line.productId);
    const quantity = Number(line.quantity);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      throw new Error("One or more cart items are invalid.");
    }
    return {
      productId: product.id,
      name: product.name,
      weight: product.weight,
      unitPrice: product.price,
      quantity
    };
  });
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const normalizedCoupon = String(couponCode || "").trim().toUpperCase();
  const percent = couponPercent ?? DEMO_COUPONS[normalizedCoupon] ?? 0;
  const discount = normalizedCoupon && Number.isInteger(percent) && percent > 0 && percent <= 90
    ? Math.round(subtotal * percent / 100)
    : 0;
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  return { items, subtotal, deliveryFee, discount, total: subtotal - discount + deliveryFee, couponCode: discount ? normalizedCoupon : "" };
}
