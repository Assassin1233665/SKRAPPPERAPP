import mongoose from "mongoose";

const SubscriptionHistorySchema = new mongoose.Schema(
  {
    user_id: {
      type: String,
      required: true,
      index: true,
    },
    plan_id: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "active", "rejected"],
      default: "pending",
    },
    expires_at: {
      type: Date,
      required: true,
    },
    activated_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  },
);

export const SubscriptionHistory = mongoose.model("SubscriptionHistory", SubscriptionHistorySchema);
