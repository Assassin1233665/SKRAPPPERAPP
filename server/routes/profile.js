import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { Profile } from "../models/Profile.js";
import { serializeProfile } from "../utils/serializers.js";

const router = Router();

router.get("/me", authenticate, async (req, res) => {
  try {
    let profile = await Profile.findOne({ user_id: req.auth.userId });
    if (!profile) {
      profile = await Profile.create({ user_id: req.auth.userId });
    }

    return res.json({ profile: serializeProfile(profile) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load profile", error: error.message });
  }
});

export default router;
