import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    weight: { type: String, required: true, trim: true, maxlength: 30 },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    alt: { type: String, required: true, maxlength: 250 },
    description: { type: String, required: true, maxlength: 1000 },
    ingredients: { type: String, default: "To be confirmed by the manufacturer." },
    nutrition: { type: String, default: "To be confirmed by the manufacturer." },
    storage: { type: String, default: "Keep refrigerated. Follow the final product pack." },
    inventory: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
