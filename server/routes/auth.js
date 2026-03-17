import { Router } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { Profile } from "../models/Profile.js";
import { authenticate, createAuthToken } from "../middleware/auth.js";
import { serializeProfile, serializeUser } from "../utils/serializers.js";

const router = Router();

router.post("/signup", async (req, res) => {
  try {
    const email = String(req.body.email ?? "").trim().toLowerCase();
    const password = String(req.body.password ?? "");

    if (!email || !password || password.length < 6) {
      return res.status(400).json({ message: "Email and password (min 6 chars) are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "Email already in use" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password_hash: passwordHash });

    const userId = user._id.toString();
    const profile = await Profile.create({ user_id: userId });

    const token = createAuthToken({ sub: userId, email: user.email, role: user.role });

    return res.status(201).json({
      token,
      user: serializeUser(user),
      profile: serializeProfile(profile),
    });
  } catch (error) {
    return res.status(500).json({ message: "Sign up failed", error: error.message });
  }
});

router.post("/signin", async (req, res) => {
  try {
    const email = String(req.body.email ?? "").trim().toLowerCase();
    const password = String(req.body.password ?? "");

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const userId = user._id.toString();
    let profile = await Profile.findOne({ user_id: userId });
    if (!profile) {
      profile = await Profile.create({ user_id: userId });
    }

    const token = createAuthToken({ sub: userId, email: user.email, role: user.role });

    return res.json({
      token,
      user: serializeUser(user),
      profile: serializeProfile(profile),
    });
  } catch (error) {
    return res.status(500).json({ message: "Sign in failed", error: error.message });
  }
});

router.get("/me", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.auth.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    let profile = await Profile.findOne({ user_id: req.auth.userId });
    if (!profile) {
      profile = await Profile.create({ user_id: req.auth.userId });
    }

    return res.json({
      user: serializeUser(user),
      profile: serializeProfile(profile),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load current user", error: error.message });
  }
});

router.post("/logout", authenticate, async (_, res) => {
  return res.json({ success: true });
});

export default router;
