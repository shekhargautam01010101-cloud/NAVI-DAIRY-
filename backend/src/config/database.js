import mongoose from "mongoose";
import { config } from "./env.js";

export async function connectDatabase() {
  if (!config.mongoUri) {
    console.warn("MONGODB_URI is not configured. Order and admin database features are unavailable.");
    return false;
  }

  await mongoose.connect(config.mongoUri);
  console.log("Connected to MongoDB");
  return true;
}
