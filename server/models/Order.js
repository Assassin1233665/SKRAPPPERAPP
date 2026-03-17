import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    user_id: {
      type: String,
      required: true,
      index: true,
    },
    service_type: {
      type: String,
      required: true,
    },
    package_size: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      default: "pending",
    },
    payment_confirmed: {
      type: Boolean,
      default: false,
    },
    gumroad_link: {
      type: String,
      default: "",
    },
    amount_paid: {
      type: Number,
      default: null,
    },
    spreadsheet_link: {
      type: String,
      default: null,
    },
    sample_link: {
      type: String,
      default: null,
    },
    notes: {
      type: String,
      default: null,
    },
    completed_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  },
);

export const Order = mongoose.model("Order", OrderSchema);
