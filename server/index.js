import express from "express";
import cors from "cors";
import { appConfig } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import { ensureSeedData } from "./services/seed.js";

import healthRoutes from "./routes/health.js";
import authRoutes from "./routes/auth.js";
import profileRoutes from "./routes/profile.js";
import ordersRoutes from "./routes/orders.js";
import subscriptionsRoutes from "./routes/subscriptions.js";
import listingsRoutes from "./routes/listings.js";

const app = express();

app.use(cors({ origin: appConfig.clientOrigin === "*" ? true : appConfig.clientOrigin }));
app.use(express.json());

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/subscriptions", subscriptionsRoutes);
app.use("/api/listings", listingsRoutes);

app.use((_, res) => {
  res.status(404).json({ message: "Route not found" });
});

const start = async () => {
  try {
    if (!appConfig.jwtSecret) {
      throw new Error("JWT_SECRET is required");
    }

    await connectDatabase();
    await ensureSeedData();

    app.listen(appConfig.port, () => {
      console.log(`API server running on http://localhost:${appConfig.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

start();
