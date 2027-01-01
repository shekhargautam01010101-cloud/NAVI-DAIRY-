import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { verifyRazorpaySignature } from "./payment.js";
import { calculateOrder } from "./pricing.js";

test("Razorpay signatures match only the order/payment pair signed by the secret", () => {
  const secret = "test-secret";
  const signature = createHmac("sha256", secret).update("order_1|pay_1").digest("hex");
  assert.equal(verifyRazorpaySignature("order_1", "pay_1", signature, secret), true);
  assert.equal(verifyRazorpaySignature("order_1", "pay_2", signature, secret), false);
  assert.equal(verifyRazorpaySignature("order_1", "pay_1", signature, "wrong-secret"), false);
  assert.equal(verifyRazorpaySignature("", "pay_1", signature, secret), false);
  assert.equal(verifyRazorpaySignature("order_1", "pay_1", `${signature}junk`, secret), false);
});

test("server pricing ignores client prices, applies the demo coupon, and calculates delivery", () => {
  const smallOrder = calculateOrder([{ productId: "paneer-200", quantity: 2, price: 0 }], "NIVA10");
  assert.deepEqual(
    { subtotal: smallOrder.subtotal, discount: smallOrder.discount, deliveryFee: smallOrder.deliveryFee, total: smallOrder.total },
    { subtotal: 160, discount: 16, deliveryFee: 40, total: 184 }
  );
  const freeDelivery = calculateOrder([{ productId: "paneer-1kg", quantity: 2 }]);
  assert.equal(freeDelivery.deliveryFee, 0);
});

test("server pricing accepts configured catalog overrides and coupon percentages", () => {
  const updatedProducts = [{ id: "paneer-200", name: "Fresh Paneer", weight: "200g", price: 95 }];
  const order = calculateOrder([{ productId: "paneer-200", quantity: 2 }], "WELCOME15", updatedProducts, 15);
  assert.equal(order.subtotal, 190);
  assert.equal(order.discount, 29);
  assert.equal(order.total, 201);
});

test("server rejects unknown products and invalid quantities", () => {
  assert.throws(() => calculateOrder([{ productId: "not-real", quantity: 1 }]), /invalid/i);
  assert.throws(() => calculateOrder([{ productId: "paneer-200", quantity: 0 }]), /invalid/i);
});
