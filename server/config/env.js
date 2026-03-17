import dotenv from "dotenv";

dotenv.config();

export const appConfig = {
  port: Number(process.env.PORT ?? 5000),
  mongodbUri: process.env.MONGODB_URI ?? "",
  jwtSecret: process.env.JWT_SECRET ?? "",
  dbName: process.env.MONGODB_DB_NAME ?? "skrapper_app",
  clientOrigin: process.env.CLIENT_ORIGIN ?? "*",
};
