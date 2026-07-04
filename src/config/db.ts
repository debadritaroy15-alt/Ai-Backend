import mongoose from "mongoose";
import { config } from "./env.js";

export let isMongoConnected = false;

export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(config.mongoUri);
    isMongoConnected = true;
    console.log("MongoDB connected");
  } catch (error) {
    isMongoConnected = false;
    console.error("MongoDB connection error (running in local memory fallback mode):", error);
  }
};

