import { Router } from "express";
import { randomUUID } from "node:crypto";
import { mkdir, open, unlink } from "node:fs/promises";
import path from "node:path";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { config, cloudinaryConfigured } from "../config/env.js";
import { requireAdmin } from "../middleware/auth.js";
import { validImageUpload } from "../utils/image.js";

const router = Router();
const uploadDir = path.resolve("uploads");
const storage = multer.diskStorage({
  destination: async (_req, _file, callback) => {
    try {
      await mkdir(uploadDir, { recursive: true });
      callback(null, uploadDir);
    } catch (error) {
      callback(error);
    }
  },
  filename: (_req, file, callback) => {
    const extension = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" }[file.mimetype];
    callback(null, `${randomUUID()}${extension}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return callback(new Error("Upload a JPG, PNG, or WebP image under 5 MB."));
    }
    return callback(null, true);
  }
});

async function matchesDeclaredImageType(filePath, mimeType) {
  const file = await open(filePath, "r");
  try {
    const header = Buffer.alloc(12);
    const { bytesRead } = await file.read(header, 0, header.length, 0);
    return validImageUpload(header.subarray(0, bytesRead), mimeType);
  } finally {
    await file.close();
  }
}

router.post("/", requireAdmin, (req, res, next) => {
  upload.single("image")(req, res, async (error) => {
    if (error) return next(error);
    if (!req.file) return res.status(400).json({ message: "Choose an image to upload." });
    let validImage;
    try {
      validImage = await matchesDeclaredImageType(req.file.path, req.file.mimetype);
    } catch (validationError) {
      await unlink(req.file.path);
      return next(validationError);
    }
    if (!validImage) {
      await unlink(req.file.path);
      return res.status(400).json({ message: "The uploaded file does not contain a valid JPG, PNG, or WebP image." });
    }
    if (!cloudinaryConfigured) {
      return res.status(201).json({ url: `/uploads/${req.file.filename}`, storage: "local" });
    }
    cloudinary.config({
      cloud_name: config.cloudinaryCloudName,
      api_key: config.cloudinaryApiKey,
      api_secret: config.cloudinaryApiSecret
    });
    try {
      const uploaded = await cloudinary.uploader.upload(req.file.path, { folder: "niva-dairy/products", resource_type: "image" });
      await unlink(req.file.path);
      return res.status(201).json({ url: uploaded.secure_url, storage: "cloudinary" });
    } catch (uploadError) {
      await unlink(req.file.path);
      return next(uploadError);
    }
  });
});

export default router;
