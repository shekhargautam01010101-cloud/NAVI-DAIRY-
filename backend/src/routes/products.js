import { Router } from "express";
import Product from "../models/Product.js";
import { catalog } from "../utils/catalog.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    if (Product.db.readyState === 1) {
      const saved = await Product.find({ active: true }).lean();
      const merged = new Map(catalog.map((item) => [item.id, item]));
      saved.forEach((item) => merged.set(item.productId, { ...item, id: item.productId }));
      return res.json([...merged.values()]);
    }
    return res.json(catalog);
  } catch (error) {
    return next(error);
  }
});

router.get("/admin/all", requireAdmin, async (_req, res, next) => {
  try {
    if (Product.db.readyState !== 1) return res.status(503).json({ message: "MongoDB is required for product administration." });
    const saved = await Product.find().sort({ createdAt: -1 }).lean();
    return res.json(saved.map((item) => ({ ...item, id: item.productId })));
  } catch (error) {
    return next(error);
  }
});

router.post("/", requireAdmin, async (req, res, next) => {
  try {
    if (Product.db.readyState !== 1) return res.status(503).json({ message: "MongoDB is required for product administration." });
    const { productId, slug, name, weight, price, image, alt, description, inventory } = req.body;
    if (![productId, slug, name, weight, image, alt, description].every((value) => typeof value === "string" && value.trim())) {
      return res.status(400).json({ message: "Complete all required product fields." });
    }
    if (!Number.isFinite(Number(price)) || Number(price) < 0 || !Number.isInteger(Number(inventory ?? 0)) || Number(inventory ?? 0) < 0) {
      return res.status(400).json({ message: "Enter a valid price and inventory count." });
    }
    const product = await Product.create({ ...req.body, price: Number(price), inventory: Number(inventory ?? 0) });
    return res.status(201).json({ ...product.toObject(), id: product.productId });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Product ID or slug already exists." });
    return next(error);
  }
});

router.patch("/:id", requireAdmin, async (req, res, next) => {
  try {
    if (Product.db.readyState !== 1) return res.status(503).json({ message: "MongoDB is required for product administration." });
    const allowed = ["name", "weight", "price", "image", "alt", "description", "inventory", "active", "ingredients", "nutrition", "storage"];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    if ("price" in updates && (!Number.isFinite(Number(updates.price)) || Number(updates.price) < 0)) {
      return res.status(400).json({ message: "Enter a valid price." });
    }
    if ("inventory" in updates && (!Number.isInteger(Number(updates.inventory)) || Number(updates.inventory) < 0)) {
      return res.status(400).json({ message: "Enter a valid inventory count." });
    }
    const product = await Product.findOneAndUpdate({ productId: req.params.id }, updates, { new: true, runValidators: true });
    return product ? res.json({ ...product.toObject(), id: product.productId }) : res.status(404).json({ message: "Product not found." });
  } catch (error) {
    return next(error);
  }
});

export default router;
