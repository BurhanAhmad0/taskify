// =============================
// Error Utility Test
// =============================
import { beforeEach, describe, expect, it, vi } from "vitest";
import { logger } from "./logger.js";
import {
  createHttpError,
  errorMiddleware,
  notFoundMiddleware,
  sendError,
} from "./error.js";

const createResponse = (requestId) => {
  const res = {
    locals: { requestId },
    status: vi.fn(),
    json: vi.fn(),
  };
  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  return res;
};

describe("createHttpError", () => {
  it("creates an Error with the provided HTTP status code", () => {
    const error = createHttpError(418, "I'm a teapot");

    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe("I'm a teapot");
    expect(error.statusCode).toBe(418);
  });
});

describe("sendError", () => {
  let logError;

  beforeEach(() => {
    logError = vi.spyOn(logger, "error").mockImplementation(() => logger);
  });

  it("sends a client error using its status code and message", () => {
    const res = createResponse("request-123");

    sendError(res, createHttpError(404, "Not found"));

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      statusCode: 404,
      message: "Not found",
      data: undefined,
    });
    expect(logError).not.toHaveBeenCalled();
  });

  it.each([
    ["ValidationError", undefined, 400],
    ["CastError", undefined, 400],
    ["Error", 11000, 409],
    ["Error", undefined, 500],
  ])("maps %s with code %s to status %i", (name, code, statusCode) => {
    const res = createResponse("request-456");
    const error = new Error("Database failure");
    error.name = name;
    error.code = code;

    sendError(res, error);

    expect(res.status).toHaveBeenCalledWith(statusCode);
    expect(res.json).toHaveBeenCalledWith({
      statusCode,
      message: statusCode >= 500 ? "Internal Server Error" : "Database failure",
      data: undefined,
    });
  });

  it.each([
    ["entity.parse.failed", "Request body contains invalid JSON."],
    ["entity.too.large", "Request body is too large."],
  ])("uses the framework message for %s errors", (type, message) => {
    const res = createResponse("request-789");
    const error = Object.assign(new Error("Parser error"), {
      status: 400,
      type,
    });

    sendError(res, error);

    expect(res.json).toHaveBeenCalledWith({
      statusCode: 400,
      message,
      data: undefined,
    });
  });

  it("logs server errors with the request ID", () => {
    const res = createResponse("request-server-error");
    const error = new Error("Internal details");

    sendError(res, error);

    expect(logError).toHaveBeenCalledWith(
      { err: error, requestId: "request-server-error" },
      "API request failed",
    );
    expect(res.json).toHaveBeenCalledWith({
      statusCode: 500,
      message: "Internal Server Error",
      data: undefined,
    });
  });
});

describe("notFoundMiddleware", () => {
  it("sends a 404 containing the requested method and path", () => {
    const res = createResponse();

    notFoundMiddleware({ method: "GET", path: "/missing" }, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      statusCode: 404,
      message: "Route GET /missing not found.",
      data: undefined,
    });
  });
});

describe("errorMiddleware", () => {
  it("passes errors onward when response headers were already sent", () => {
    const error = new Error("Already started response");
    const next = vi.fn();

    expect(errorMiddleware(error, {}, { headersSent: true }, next)).toBe(
      undefined,
    );
    expect(next).toHaveBeenCalledWith(error);
  });

  it("sends the error using the request ID when headers are available", () => {
    const res = createResponse();

    errorMiddleware(
      createHttpError(403, "Forbidden"),
      { requestId: "middleware-request" },
      res,
      vi.fn(),
    );

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      statusCode: 403,
      message: "Forbidden",
      data: undefined,
    });
  });
});
