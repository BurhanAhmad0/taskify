// =============================
// Logger
// =============================
import "dotenv/config";
import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL?.trim() || "info",
  base: {
    service: "taskify-api",
    environment: process.env.NODE_ENV?.trim() || "development",
  },
  redact: {
    paths: [
      "password",
      "hashedPassword",
      "accessToken",
      "refreshToken",
      "JWT_ACCESS_SECRET",
      "JWT_REFRESH_SECRET",
      "MONGODB_URI",
    ],
    censor: "[REDACTED]",
  },
});
// Configures application logging and sensitive-field redaction.
