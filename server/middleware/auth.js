import jwt from "jsonwebtoken";
import { appConfig } from "../config/env.js";

export const createAuthToken = (payload) => {
  if (!appConfig.jwtSecret) {
    throw new Error("JWT_SECRET is required");
  }

  return jwt.sign(payload, appConfig.jwtSecret, { expiresIn: "7d" });
};

export const authenticate = (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const token = header.slice(7);
    const decoded = jwt.verify(token, appConfig.jwtSecret);
    req.auth = {
      userId: decoded.sub,
      email: decoded.email,
      role: decoded.role,
    };
    next();
  } catch {
    return res.status(401).json({ message: "Unauthorized" });
  }
};
