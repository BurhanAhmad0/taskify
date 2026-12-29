// =============================
// Response Utility Test
// =============================
import { describe, expect, it, vi } from "vitest";
import { Response, sendValidationErrors } from "./response.js";

describe("Response", () => {
  it("stores the status, message, and optional data", () => {
    expect(new Response(200, "Success", { result: true })).toEqual({
      statusCode: 200,
      message: "Success",
      data: { result: true },
    });
  });

  it("keeps response data undefined when it is omitted", () => {
    expect(new Response(204, "No content")).toEqual({
      statusCode: 204,
      message: "No content",
      data: undefined,
    });
  });
});

describe("sendValidationErrors", () => {
  it("sends validation errors using the standard 400 response", () => {
    const errors = { email: "Email is required." };
    const res = {
      status: vi.fn(),
      json: vi.fn(),
    };
    res.status.mockReturnValue(res);
    res.json.mockReturnValue(res);

    expect(sendValidationErrors(res, errors)).toBe(res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      statusCode: 400,
      message: "Invalid request data.",
      data: { errors },
    });
  });
});
