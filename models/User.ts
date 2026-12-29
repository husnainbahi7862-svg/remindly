import { Schema, models, model } from "mongoose";

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    passwordHash: { type: String, required: true },
    verified: { type: Boolean, default: false },
    otpHash: { type: String, default: "" },
    otpExpires: { type: Date },
    otpSentAt: { type: Date },
    resetHash: { type: String, default: "" },
    resetExpires: { type: Date },
    resetSentAt: { type: Date },
    resetAttempts: { type: Number, default: 0 },
    weeklySummary: { type: Boolean, default: true },
    lastSummaryAt: { type: Date },
  },
  { timestamps: true }
);

export default models.User || model("User", UserSchema);
