import mongoose from "mongoose";

const inquirySchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["contact", "newsletter"], required: true },
    name: { type: String, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, index: true },
    topic: { type: String, trim: true, maxlength: 80 },
    message: { type: String, trim: true, maxlength: 2000 }
  },
  { timestamps: true }
);

export default mongoose.model("Inquiry", inquirySchema);
