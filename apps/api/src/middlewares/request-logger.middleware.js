// =============================
// Request Logger Middleware
// =============================
import { randomUUID } from "node:crypto";
import { logger } from "../utils/logger.js";

export const requestLogger = (req, res, next) => {
  const requestId = randomUUID();
  const startedAt = process.hrtime.bigint();

  req.requestId = requestId;
  res.locals.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);

  res.on("finish", () => {
    const durationMs =
      Math.round(
        (Number(process.hrtime.bigint() - startedAt) / 1_000_000) * 100,
      ) / 100;
    const event = {
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs,
    };

    if (res.statusCode >= 500) {
      logger.error(event, "HTTP request completed with a server error");
    } else if (res.statusCode >= 400) {
      logger.warn(event, "HTTP request completed with a client error");
    } else {
      logger.info(event, "HTTP request completed");
    }
  });

  return next();
};
// Logs HTTP request metadata and response timings.
