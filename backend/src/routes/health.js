import { Router } from "express";
import mongoose from "mongoose";
import { config, razorpayConfigured } from "../config/env.js";

const router = Router();

router.get("/", (_req, res) => {
  res.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "unavailable",
    paymentMode: razorpayConfigured ? "razorpay" : config.demoMode ? "demo" : "unconfigured"
  });
});

export default router;
