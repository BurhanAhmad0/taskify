// =============================
// Error
// =============================
import { Response } from "./response.js";
import { logger } from "./logger.js";

// Creates an error with an HTTP status code for service-layer failures.
export const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Converts an application error into a consistent HTTP response.
export const sendError = (res, error, requestId = res.locals?.requestId) => {
  let statusCode = error.statusCode ?? error.status;
  if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) {
    statusCode =
      error.name === "ValidationError" || error.name === "CastError"
        ? 400
        : error.code === 11000
          ? 409
          : 500;
  }

  let message = statusCode >= 500 ? "Internal Server Error" : error.message;
  if (error.type === "entity.parse.failed") {
    message = "Request body contains invalid JSON.";
  } else if (error.type === "entity.too.large") {
    message = "Request body is too large.";
  }

  if (statusCode >= 500) {
    logger.error({ err: error, requestId }, "API request failed");
  }

  return res.status(statusCode).json(new Response(statusCode, message));
};

export const notFoundMiddleware = (req, res) =>
  sendError(
    res,
    createHttpError(404, `Route ${req.method} ${req.path} not found.`),
  );

export const errorMiddleware = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  return sendError(res, error, req.requestId);
};
// Converts service and framework errors into API responses.
