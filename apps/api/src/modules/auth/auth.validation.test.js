// =============================
// Auth Validation Test
// =============================
import { describe, expect, it } from "vitest";
import { validateCreateUser, validateLoginUser } from "./auth.validation.js";

describe("validateCreateUser", () => {
  it("accepts a valid registration payload", () => {
    expect(
      validateCreateUser({
        firstName: "Ada",
        lastName: "Lovelace",
        email: "ada@example.com",
        password: "password123",
      }),
    ).toEqual({});
  });

  it("requires an object body", () => {
    expect(validateCreateUser([])).toEqual({
      body: "Request body must be an object.",
    });
    expect(validateCreateUser(null)).toEqual({
      body: "Request body must be an object.",
    });
  });

  it("rejects unsupported fields", () => {
    expect(
      validateCreateUser({
        firstName: "Ada",
        lastName: "Lovelace",
        email: "ada@example.com",
        password: "password123",
        admin: true,
      }).fields,
    ).toBe("Unsupported authentication fields: admin.");
  });

  it("validates names, email, and password limits", () => {
    const errors = validateCreateUser({
      firstName: "A",
      lastName: "L".repeat(51),
      email: "not-an-email",
      password: "short",
    });

    expect(errors).toMatchObject({
      firstName: "First name must be at least 2 characters.",
      lastName: "Last name cannot exceed 50 characters.",
      email: "Please enter a valid email address.",
      password: "Password must be at least 8 characters.",
    });
  });

  it("requires all registration fields", () => {
    expect(validateCreateUser({})).toMatchObject({
      firstName: "First name must be at least 2 characters.",
      lastName: "Last name must be at least 2 characters.",
      email: "Email is required.",
      password: "Password is required.",
    });
  });
});

describe("validateLoginUser", () => {
  it("accepts valid login credentials", () => {
    expect(
      validateLoginUser({
        email: "ada@example.com",
        password: "password123",
      }),
    ).toEqual({});
  });

  it("requires an object body", () => {
    expect(validateLoginUser([])).toEqual({
      body: "Request body must be an object.",
    });
    expect(validateLoginUser(null)).toEqual({
      body: "Request body must be an object.",
    });
  });

  it("rejects unsupported fields", () => {
    expect(
      validateLoginUser({
        email: "ada@example.com",
        password: "password123",
        extra: true,
      }).fields,
    ).toBe("Unsupported authentication fields: extra.");
  });

  it("validates email and password", () => {
    expect(validateLoginUser({ email: "invalid", password: "short" })).toEqual({
      email: "Please enter a valid email address.",
      password: "Password must be at least 8 characters.",
    });
  });

  it("requires email and password", () => {
    expect(validateLoginUser({})).toEqual({
      email: "Email is required.",
      password: "Password is required.",
    });
  });
});
