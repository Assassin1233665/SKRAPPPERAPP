import mongoose from "mongoose";
import { appConfig } from "./env.js";

export const connectDatabase = async () => {
  if (!appConfig.mongodbUri) {
    throw new Error("MONGODB_URI is required");
  }

  await mongoose.connect(appConfig.mongodbUri, {
    dbName: appConfig.dbName,
  });

  return mongoose.connection;
};
