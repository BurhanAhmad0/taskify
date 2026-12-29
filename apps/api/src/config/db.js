// =============================
// Db
// =============================
import { connect } from "mongoose";
import { env } from "./env.js";

// Connects to MongoDB and surfaces connection failures to the caller.
export const connectDB = async () => {
  try {
    await connect(env.MONGODB_URI);
  } catch (error) {
    throw new Error("MongoDB connection failed.", { cause: error });
  }
};
// Provides the MongoDB connection helper.
