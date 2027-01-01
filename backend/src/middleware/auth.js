import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

export function requireAdmin(req, res, next) {
  const token = req.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token || !config.jwtSecret) {
    return res.status(401).json({ message: "Admin authentication required." });
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    if (payload.role !== "admin") throw new Error("Invalid role");
    req.admin = payload;
    return next();
  } catch {
    return res.status(401).json({ message: "Admin session is invalid or expired." });
  }
}
