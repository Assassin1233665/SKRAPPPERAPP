import mongoose from "mongoose";

const ProfileSchema = new mongoose.Schema(
  {
    user_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    credits: {
      type: Number,
      default: 0,
    },
    credits_expiry: {
      type: Date,
      default: null,
    },
    subscription_active: {
      type: Boolean,
      default: false,
    },
    subscription_start: {
      type: Date,
      default: null,
    },
    subscription_end: {
      type: Date,
      default: null,
    },
    terms_accepted: {
      type: Boolean,
      default: false,
    },
    terms_accepted_date: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  },
);

export const Profile = mongoose.model("Profile", ProfileSchema);
