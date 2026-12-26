import { Schema, models, model } from "mongoose";

const LogSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    reminderId: { type: Schema.Types.ObjectId, ref: "Reminder" },
    title: { type: String, default: "" },
    category: { type: String, default: "" },
    channel: { type: String, enum: ["Email", "SMS"], default: "Email" },
    to: { type: String, default: "" },
    status: { type: String, enum: ["Sent", "Failed"], required: true },
    error: { type: String, default: "" },
  },
  { timestamps: true }
);

export default models.NotificationLog || model("NotificationLog", LogSchema);
