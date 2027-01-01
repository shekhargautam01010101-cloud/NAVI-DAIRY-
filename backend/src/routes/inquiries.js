import { Router } from "express";
import Inquiry from "../models/Inquiry.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/inquiries/admin", requireAdmin, async (_req, res, next) => {
  try {
    if (Inquiry.db.readyState !== 1) return res.status(503).json({ message: "MongoDB is required to view saved inquiries." });
    const inquiries = await Inquiry.find().sort({ createdAt: -1 }).limit(200).lean();
    return res.json(inquiries);
  } catch (error) {
    return next(error);
  }
});

router.post("/contact", async (req, res, next) => {
  try {
    if (Inquiry.db.readyState !== 1) return res.status(503).json({ message: "The contact inbox is unavailable. Please contact the NIVA team through its configured support channel." });
    const { name, email, topic, message } = req.body;
    if (typeof name !== "string" || !name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "")) || typeof message !== "string" || message.trim().length < 10) {
      return res.status(400).json({ message: "Please provide your name, a valid email address, and a message of at least 10 characters." });
    }
    await Inquiry.create({ type: "contact", name, email, topic, message });
    return res.status(201).json({ message: "Your note has been saved for the NIVA team." });
  } catch (error) {
    return next(error);
  }
});

router.post("/newsletter", async (req, res, next) => {
  try {
    if (Inquiry.db.readyState !== 1) return res.status(503).json({ message: "Newsletter sign-up is unavailable until the database is configured." });
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: "Enter a valid email address." });
    const existing = await Inquiry.findOne({ type: "newsletter", email });
    if (!existing) await Inquiry.create({ type: "newsletter", email });
    return res.status(201).json({ message: "Thanks for signing up." });
  } catch (error) {
    return next(error);
  }
});

export default router;
