import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { LeadListing } from "../models/LeadListing.js";
import { serializeListing } from "../utils/serializers.js";

const router = Router();

router.get("/", authenticate, async (_, res) => {
  try {
    const listings = await LeadListing.find().sort({ featured: -1, created_at: -1 });
    return res.json({ listings: listings.map(serializeListing) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load listings", error: error.message });
  }
});

export default router;
