import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { SubscriptionPlan } from "../models/SubscriptionPlan.js";
import { SubscriptionHistory } from "../models/SubscriptionHistory.js";
import { Profile } from "../models/Profile.js";
import {
  serializeProfile,
  serializeSubscriptionHistory,
  serializeSubscriptionPlan,
} from "../utils/serializers.js";

const router = Router();

router.get("/plans", async (_, res) => {
  try {
    const plans = await SubscriptionPlan.find().sort({ display_order: 1 });
    return res.json({ plans: plans.map(serializeSubscriptionPlan) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load subscription plans", error: error.message });
  }
});

router.get("/pending", authenticate, async (req, res) => {
  try {
    const history = await SubscriptionHistory.findOne({
      user_id: req.auth.userId,
      status: "pending",
    }).sort({ created_at: -1 });

    if (!history) {
      return res.json({ pending: null });
    }

    const plan = await SubscriptionPlan.findById(history.plan_id);
    return res.json({
      pending: serializeSubscriptionHistory(history, plan?.name ?? "Unknown Plan"),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load pending subscription", error: error.message });
  }
});

router.post("/pending", authenticate, async (req, res) => {
  try {
    const planId = String(req.body.plan_id ?? "");
    const expiresAtRaw = req.body.expires_at;

    if (!planId) {
      return res.status(400).json({ message: "plan_id is required" });
    }

    const plan = await SubscriptionPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({ message: "Subscription plan not found" });
    }

    let profile = await Profile.findOne({ user_id: req.auth.userId });
    if (!profile) {
      profile = await Profile.create({ user_id: req.auth.userId });
    }

    if (profile.subscription_active) {
      return res.status(400).json({ message: "Subscription already active" });
    }

    const existingPending = await SubscriptionHistory.findOne({
      user_id: req.auth.userId,
      status: "pending",
    });

    if (existingPending) {
      return res.status(400).json({ message: "Pending subscription already exists" });
    }

    const expiresAt = expiresAtRaw
      ? new Date(expiresAtRaw)
      : new Date(Date.now() + plan.validity_days * 24 * 60 * 60 * 1000);

    const history = await SubscriptionHistory.create({
      user_id: req.auth.userId,
      plan_id: planId,
      status: "pending",
      expires_at: expiresAt,
    });

    return res.status(201).json({
      pending: serializeSubscriptionHistory(history, plan.name),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create pending subscription", error: error.message });
  }
});

router.post("/pending/reject", authenticate, async (req, res) => {
  try {
    const historyId = req.body.history_id ? String(req.body.history_id) : null;

    if (historyId) {
      const history = await SubscriptionHistory.findById(historyId);
      if (!history) {
        return res.status(404).json({ message: "Pending subscription not found" });
      }

      if (history.user_id !== req.auth.userId && req.auth.email !== "admin@example.com") {
        return res.status(403).json({ message: "Forbidden" });
      }

      history.status = "rejected";
      await history.save();
      return res.json({ success: true });
    }

    await SubscriptionHistory.updateMany(
      { user_id: req.auth.userId, status: "pending" },
      { status: "rejected" },
    );

    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ message: "Failed to reject pending subscription", error: error.message });
  }
});

router.post("/activate", authenticate, async (req, res) => {
  try {
    if (req.auth.email !== "admin@example.com") {
      return res.status(403).json({ message: "Only admin can activate subscriptions" });
    }

    const userId = String(req.body.user_id ?? "");
    const planId = String(req.body.plan_id ?? "");

    if (!userId || !planId) {
      return res.status(400).json({ message: "user_id and plan_id are required" });
    }

    const plan = await SubscriptionPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({ message: "Subscription plan not found" });
    }

    let profile = await Profile.findOne({ user_id: userId });
    if (!profile) {
      profile = await Profile.create({ user_id: userId });
    }

    const now = new Date();
    const subscriptionEnd = new Date(now.getTime() + plan.validity_days * 24 * 60 * 60 * 1000);

    profile.subscription_active = true;
    profile.subscription_start = now;
    profile.subscription_end = subscriptionEnd;
    profile.credits_expiry = subscriptionEnd;
    profile.credits = (profile.credits ?? 0) + plan.lead_credits;
    await profile.save();

    const pending = await SubscriptionHistory.findOne({
      user_id: userId,
      status: "pending",
    }).sort({ created_at: -1 });

    if (pending) {
      pending.plan_id = plan._id.toString();
      pending.status = "active";
      pending.activated_at = now;
      pending.expires_at = subscriptionEnd;
      await pending.save();
    } else {
      await SubscriptionHistory.create({
        user_id: userId,
        plan_id: plan._id.toString(),
        status: "active",
        activated_at: now,
        expires_at: subscriptionEnd,
      });
    }

    return res.json({ profile: serializeProfile(profile) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to activate subscription", error: error.message });
  }
});

export default router;
