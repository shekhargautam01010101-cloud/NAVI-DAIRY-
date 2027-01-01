import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { config } from "./config/env.js";
import healthRouter from "./routes/health.js";
import productsRouter from "./routes/products.js";
import authRouter from "./routes/auth.js";
import ordersRouter from "./routes/orders.js";
import uploadsRouter from "./routes/uploads.js";
import couponsRouter from "./routes/coupons.js";
import inquiriesRouter from "./routes/inquiries.js";

const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: config.frontendUrl }));
app.use(express.json({ limit: "100kb" }));
app.use("/uploads", express.static(path.resolve("uploads"), { maxAge: "1d" }));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: "draft-7", legacyHeaders: false }));
app.use("/api/health", healthRouter);
app.use("/api/products", productsRouter);
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 }), authRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/uploads", uploadsRouter);
app.use("/api/coupons", couponsRouter);
app.use("/api", inquiriesRouter);
app.use((req, res) => res.status(404).json({ message: `No route for ${req.method} ${req.path}` }));
app.use((error, _req, res, _next) => {
  console.error(error);
  const status = error.status || error.statusCode || (error.code?.startsWith("LIMIT_") ? 413 : error.message?.startsWith("Upload a ") ? 400 : 500);
  res.status(status).json({ message: status < 500 ? error.message : "The server could not complete this request." });
});

export default app;
