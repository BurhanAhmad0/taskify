// =============================
// Cors
// =============================
import { env } from "./env.js";

export const corsOptions = {
  origin: env.CORS_ORIGIN,
  credentials: true,
  methods: ["GET", "PUT", "DELETE", "POST", "PATCH"],
};
// Defines the allowed cross-origin HTTP configuration.
