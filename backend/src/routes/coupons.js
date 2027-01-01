import { Router } from "express";
import Coupon from "../models/Coupon.js";
import { requireAdmin } from "../middleware/auth.js";
import { DEMO_COUPONS } from "../utils/pricing.js";

const router = Router();

router.post("/validate", async (req, res, next) => {
  try {
    const code = String(req.body.code || "").trim().toUpperCase();
    if (!/^[A-Z0-9]{3,24}$/.test(code)) return res.status(400).json({ message: "Enter a valid coupon code." });
    const saved = Coupon.db.readyState === 1 ? await Coupon.findOne({ code, active: true }).lean() : null;
    const percent = saved?.percent || DEMO_COUPONS[code];
    return percent
      ? res.json({ code, percent })
      : res.status(404).json({ message: "That coupon code is not available." });
  } catch (error) {
    return next(error);
  }
});

router.get("/", requireAdmin, async (_req, res, next) => {
  try {
    if (Coupon.db.readyState !== 1) return res.status(503).json({ message: "MongoDB is required for coupon management." });
    const saved = await Coupon.find().sort({ createdAt: -1 }).lean();
    const defaults = Object.entries(DEMO_COUPONS).map(([code, percent]) => ({ code, percent, active: true, builtIn: true }));
    return res.json([...defaults, ...saved.filter((coupon) => !DEMO_COUPONS[coupon.code])]);
  } catch (error) {
    return next(error);
  }
});

router.post("/", requireAdmin, async (req, res, next) => {
  try {
    if (Coupon.db.readyState !== 1) return res.status(503).json({ message: "MongoDB is required for coupon management." });
    const code = String(req.body.code || "").trim().toUpperCase();
    const percent = Number(req.body.percent);
    if (!/^[A-Z0-9]{3,24}$/.test(code) || !Number.isInteger(percent) || percent < 1 || percent > 90) {
      return res.status(400).json({ message: "Enter a 3–24 character code and discount from 1–90%." });
    }
    if (DEMO_COUPONS[code]) return res.status(409).json({ message: "That built-in demo code already exists." });
    const coupon = await Coupon.create({ code, percent });
    return res.status(201).json(coupon);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "That coupon code already exists." });
    return next(error);
  }
});

router.patch("/:code", requireAdmin, async (req, res, next) => {
  try {
    if (Coupon.db.readyState !== 1) return res.status(503).json({ message: "MongoDB is required for coupon management." });
    const code = req.params.code.toUpperCase();
    if (DEMO_COUPONS[code]) return res.status(400).json({ message: "The built-in demo code cannot be changed." });
    if (typeof req.body.active !== "boolean") return res.status(400).json({ message: "Provide an active status." });
    const coupon = await Coupon.findOneAndUpdate({ code }, { active: req.body.active }, { new: true });
    return coupon ? res.json(coupon) : res.status(404).json({ message: "Coupon not found." });
  } catch (error) {
    return next(error);
  }
});

export default router;
