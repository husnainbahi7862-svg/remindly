import { Schema, models, model } from "mongoose";

const JobSchema = new Schema(
  {
    reminderId: { type: Schema.Types.ObjectId, ref: "Reminder", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sendAt: { type: Date, required: true, index: true },
    label: { type: String, default: "" },
    status: { type: String, enum: ["pending", "processing", "sent", "failed"], default: "pending", index: true },
    retryCount: { type: Number, default: 0 },
    lastError: { type: String, default: "" },
    sentAt: { type: Date },
  },
  { timestamps: true }
);

export default models.ReminderJob || model("ReminderJob", JobSchema);
