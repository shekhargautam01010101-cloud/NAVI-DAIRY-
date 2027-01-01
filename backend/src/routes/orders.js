import { Router } from "express";
import { randomUUID } from "node:crypto";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";
import { requireAdmin } from "../middleware/auth.js";
import { config, razorpayConfigured } from "../config/env.js";
import { calculateOrder, DEMO_COUPONS } from "../utils/pricing.js";
import { verifyRazorpaySignature } from "../utils/payment.js";
import { catalog } from "../utils/catalog.js";

const router = Router();
const customerFields = ["name", "phone", "email", "address", "city", "state", "pinCode"];

function databaseUnavailable(res) {
  return res.status(503).json({ message: "Order storage is unavailable. Configure MongoDB before placing an order." });
}

router.post("/", async (req, res, next) => {
  try {
    if (Order.db.readyState !== 1) return databaseUnavailable(res);
    const customer = req.body.customer || {};
    for (const field of customerFields) {
      if (typeof customer[field] !== "string" || !customer[field].trim()) {
        return res.status(400).json({ message: `Please provide your ${field}.` });
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) return res.status(400).json({ message: "Enter a valid email address." });
    if (String(customer.phone).replace(/\D/g, "").length < 10) return res.status(400).json({ message: "Enter a valid phone number." });
    const savedProducts = await Product.find({ active: true }).lean();
    const sourceCatalog = savedProducts.length
      ? [
          ...catalog.filter((item) => !savedProducts.some((saved) => saved.productId === item.id)),
          ...savedProducts.map((item) => ({ ...item, id: item.productId }))
        ]
      : undefined;
    const couponCode = String(req.body.couponCode || "").trim().toUpperCase();
    const savedCoupon = couponCode ? await Coupon.findOne({ code: couponCode, active: true }).lean() : null;
    if (couponCode && !DEMO_COUPONS[couponCode] && !savedCoupon) {
      return res.status(400).json({ message: "That coupon is no longer available. Review your order total and try again." });
    }
    const couponPercent = savedCoupon?.percent ?? undefined;
    const totals = calculateOrder(req.body.items, couponCode, sourceCatalog, couponPercent);
    const orderId = `NIVA-${randomUUID().toUpperCase()}`;
    const paymentMode = razorpayConfigured ? "razorpay" : config.demoMode ? "demo" : null;
    if (!paymentMode) return res.status(503).json({ message: "Payment is not configured. Enable DEMO_MODE or configure Razorpay keys." });
    const order = await Order.create({ orderId, customer, ...totals, paymentMode });

    if (paymentMode === "demo") {
      return res.status(201).json({
        orderId,
        paymentMode,
        demoMode: true,
        amount: totals.total,
        message: "DEMO MODE: no real payment will be collected."
      });
    }

    const Razorpay = (await import("razorpay")).default;
    const gateway = new Razorpay({ key_id: config.razorpayKeyId, key_secret: config.razorpayKeySecret });
    try {
      const paymentOrder = await gateway.orders.create({
        amount: totals.total * 100,
        currency: "INR",
        receipt: orderId,
        notes: { storeOrderId: orderId }
      });
      order.razorpayOrderId = paymentOrder.id;
      await order.save();
      return res.status(201).json({
        orderId,
        paymentMode,
        demoMode: false,
        amount: totals.total,
        razorpay: { keyId: config.razorpayKeyId, orderId: paymentOrder.id, amount: paymentOrder.amount, currency: paymentOrder.currency }
      });
    } catch (error) {
      await Order.deleteOne({ _id: order._id });
      return next(error);
    }
  } catch (error) {
    if (error.message.includes("cart") || error.message.includes("product")) return res.status(400).json({ message: error.message });
    return next(error);
  }
});

router.post("/:id/demo-payment", async (req, res, next) => {
  try {
    if (!config.demoMode || Order.db.readyState !== 1) {
      return res.status(403).json({ message: "Demo payment is disabled." });
    }
    const order = await Order.findOne({ orderId: req.params.id });
    if (!order) return res.status(404).json({ message: "Order not found." });
    if (order.paymentMode !== "demo") return res.status(400).json({ message: "This order is not a demo payment." });
    if (order.paymentStatus !== "pending") return res.status(409).json({ message: "This order has already been processed." });
    order.paymentStatus = "paid";
    await order.save();
    return res.json({ orderId: order.orderId, paymentStatus: order.paymentStatus, demoMode: true });
  } catch (error) {
    return next(error);
  }
});

router.post("/:id/payment-failed", async (req, res, next) => {
  try {
    if (Order.db.readyState !== 1) return databaseUnavailable(res);
    const order = await Order.findOneAndUpdate(
      { orderId: req.params.id, paymentStatus: "pending" },
      { paymentStatus: "failed" },
      { new: true }
    );
    return order ? res.json({ orderId: order.orderId, paymentStatus: order.paymentStatus }) : res.status(404).json({ message: "Pending order not found." });
  } catch (error) {
    return next(error);
  }
});

router.post("/:id/verify-payment", async (req, res, next) => {
  try {
    if (Order.db.readyState !== 1) return databaseUnavailable(res);
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const order = await Order.findOne({ orderId: req.params.id });
    if (!order || order.razorpayOrderId !== razorpay_order_id || order.paymentMode !== "razorpay") {
      return res.status(400).json({ message: "Payment order does not match." });
    }
    if (order.paymentStatus !== "pending") {
      return res.status(409).json({ message: "This payment has already been processed." });
    }
    if (!verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature, config.razorpayKeySecret)) {
      order.paymentStatus = "failed";
      await order.save();
      return res.status(400).json({ message: "Payment signature verification failed." });
    }
    order.paymentStatus = "paid";
    order.razorpayPaymentId = razorpay_payment_id;
    await order.save();
    return res.json({ orderId: order.orderId, paymentStatus: order.paymentStatus });
  } catch (error) {
    return next(error);
  }
});

router.get("/history", async (req, res, next) => {
  try {
    if (Order.db.readyState !== 1) return databaseUnavailable(res);
    const email = String(req.query.email || "").trim().toLowerCase();
    const phone = String(req.query.phone || "").trim();
    if (!email || !phone) return res.status(400).json({ message: "Email and phone are required." });
    const orders = await Order.find({ "customer.email": email, "customer.phone": phone })
      .select("orderId items total status paymentStatus paymentMode createdAt")
      .sort({ createdAt: -1 }).lean();
    return res.json(orders);
  } catch (error) {
    return next(error);
  }
});

router.get("/track/:id", async (req, res, next) => {
  try {
    if (Order.db.readyState !== 1) return databaseUnavailable(res);
    const order = await Order.findOne({ orderId: req.params.id }).select("orderId status paymentStatus createdAt updatedAt").lean();
    return order ? res.json(order) : res.status(404).json({ message: "Order not found." });
  } catch (error) {
    return next(error);
  }
});

router.get("/admin/all", requireAdmin, async (_req, res, next) => {
  try {
    if (Order.db.readyState !== 1) return databaseUnavailable(res);
    const orders = await Order.find().sort({ createdAt: -1 }).limit(200).lean();
    return res.json(orders);
  } catch (error) {
    return next(error);
  }
});

router.patch("/admin/:id/status", requireAdmin, async (req, res, next) => {
  try {
    const allowed = ["confirmed", "preparing", "out-for-delivery", "delivered", "cancelled"];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid order status." });
    const order = await Order.findOneAndUpdate({ orderId: req.params.id }, { status: req.body.status }, { new: true });
    return order ? res.json(order) : res.status(404).json({ message: "Order not found." });
  } catch (error) {
    return next(error);
  }
});

router.get("/admin/summary", requireAdmin, async (_req, res, next) => {
  try {
    const [orders, revenue] = await Promise.all([
      Order.countDocuments(),
      Order.aggregate([{ $match: { paymentStatus: "paid" } }, { $group: { _id: null, total: { $sum: "$total" } } }])
    ]);
    return res.json({ orders, revenue: revenue[0]?.total || 0 });
  } catch (error) {
    return next(error);
  }
});

export default router;
