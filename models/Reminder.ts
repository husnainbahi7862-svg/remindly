import { Schema, models, model } from "mongoose";

const RuleSchema = new Schema(
  { value: { type: Number, required: true }, unit: { type: String, enum: ["days", "hours", "minutes"], required: true } },
  { _id: false }
);

const PersonSchema = new Schema(
  { email: { type: String, default: "" }, phone: { type: String, default: "" } },
  { _id: false }
);

const ReminderSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    notes: { type: String, default: "" },
    message: { type: String, default: "", maxlength: 500 },
    category: { type: String, default: "Event", trim: true, maxlength: 30 },
    dueDate: { type: Date, required: true },
    rules: { type: [RuleSchema], default: [] },
    people: { type: [PersonSchema], default: [] },
    useEmail: { type: Boolean, default: true },
    useSms: { type: Boolean, default: false },
    photoUrl: { type: String, default: "" },
  },
  { timestamps: true }
);

export default models.Reminder || model("Reminder", ReminderSchema);
