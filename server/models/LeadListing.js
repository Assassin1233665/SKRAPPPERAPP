import mongoose from "mongoose";

const LeadListingSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    lead_count: {
      type: Number,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    country: {
      type: String,
      default: null,
    },
    industry: {
      type: String,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    verification_status: {
      type: String,
      default: "unverified",
    },
    featured: {
      type: Boolean,
      default: false,
    },
    sample_link: {
      type: String,
      default: null,
    },
    download_link: {
      type: String,
      default: "",
    },
    redirect_url: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  },
);

export const LeadListing = mongoose.model("LeadListing", LeadListingSchema);
