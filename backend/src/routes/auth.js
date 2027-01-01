import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

router.post("/login", async (req, res) => {
  if (!config.adminEmail || !config.adminPasswordHash || !config.jwtSecret) {
    return res.status(503).json({ message: "Admin access is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD_HASH, and JWT_SECRET." });
  }
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (email !== config.adminEmail.toLowerCase() || !(await bcrypt.compare(password, config.adminPasswordHash))) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }
  const token = jwt.sign({ role: "admin", email }, config.jwtSecret, { expiresIn: "8h" });
  return res.json({ token, email });
});

router.get("/me", requireAdmin, (req, res) => res.json({ email: req.admin.email }));

export default router;
