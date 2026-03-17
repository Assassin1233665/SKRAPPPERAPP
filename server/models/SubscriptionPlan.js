import mongoose from "mongoose";

const SubscriptionPlanSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    lead_credits: {
      type: Number,
      required: true,
    },
    validity_days: {
      type: Number,
      default: 30,
    },
    features: {
      type: [String],
      default: [],
    },
    gumroad_link: {
      type: String,
      default: "",
    },
    featured: {
      type: Boolean,
      default: false,
    },
    is_custom: {
      type: Boolean,
      default: false,
    },
    display_order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  },
);

export const SubscriptionPlan = mongoose.model("SubscriptionPlan", SubscriptionPlanSchema);
