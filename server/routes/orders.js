import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { Order } from "../models/Order.js";
import { Profile } from "../models/Profile.js";
import { serializeOrder, serializeProfile } from "../utils/serializers.js";

const router = Router();

router.get("/", authenticate, async (req, res) => {
  try {
    const orders = await Order.find({ user_id: req.auth.userId }).sort({ created_at: -1 });
    return res.json({ orders: orders.map(serializeOrder) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load orders", error: error.message });
  }
});

router.post("/", authenticate, async (req, res) => {
  try {
    const body = req.body ?? {};
    const order = await Order.create({
      user_id: req.auth.userId,
      service_type: body.service_type ?? "pay-as-you-go",
      package_size: Number(body.package_size ?? 0),
      status: body.status ?? "pending",
      payment_confirmed: Boolean(body.payment_confirmed),
      gumroad_link: body.gumroad_link ?? "",
      amount_paid: body.amount_paid ?? null,
      spreadsheet_link: body.spreadsheet_link ?? null,
      sample_link: body.sample_link ?? null,
      notes: body.notes ?? null,
      completed_at: body.completed_at ?? null,
    });

    return res.status(201).json({ order: serializeOrder(order) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create order", error: error.message });
  }
});

router.post("/credit", authenticate, async (req, res) => {
  try {
    const packageSize = Number(req.body.package_size ?? 0);

    if (!packageSize || packageSize < 1) {
      return res.status(400).json({ message: "Valid package_size is required" });
    }

    let profile = await Profile.findOne({ user_id: req.auth.userId });
    if (!profile) {
      profile = await Profile.create({ user_id: req.auth.userId });
    }

    if (profile.credits < packageSize) {
      return res.status(400).json({ message: "Insufficient credits" });
    }

    const order = await Order.create({
      user_id: req.auth.userId,
      service_type: req.body.service_type ?? "apollo",
      package_size: packageSize,
      status: "pending",
      payment_confirmed: true,
      gumroad_link: "",
      notes: req.body.notes ?? null,
    });

    profile.credits = profile.credits - packageSize;
    await profile.save();

    return res.status(201).json({
      order: serializeOrder(order),
      profile: serializeProfile(profile),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to place credit order", error: error.message });
  }
});

export default router;
