// =============================
// Authentication Service Test
// =============================
import { beforeEach, describe, expect, it, vi } from "vitest";

const { userModel } = vi.hoisted(() => ({
  userModel: {
    create: vi.fn(),
    findById: vi.fn(),
    findOne: vi.fn(),
    updateOne: vi.fn(),
  },
}));

vi.mock("../users/user.model.js", () => ({ default: userModel }));

import {
  getCurrentUserService,
  loginService,
  registerService,
} from "./auth.service.js";

const createUser = (overrides = {}) => ({
  _id: "user-id",
  hashedPassword: "new-hash",
  hashed_password: undefined,
  comparePassword: vi.fn().mockResolvedValue(true),
  toObject: () => ({
    _id: "user-id",
    firstName: "Ada",
    lastName: "Lovelace",
    hashedPassword: "new-hash",
  }),
  ...overrides,
});

describe("authentication services", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("registerService", () => {
    it("validates required fields", async () => {
      await expect(registerService({})).rejects.toMatchObject({
        statusCode: 400,
        message: "All fields are required",
      });
      expect(userModel.findOne).not.toHaveBeenCalled();
    });

    it("rejects an already registered email", async () => {
      userModel.findOne.mockResolvedValue({});

      await expect(
        registerService({
          firstName: "Ada",
          lastName: "Lovelace",
          email: " ada@example.com ",
          password: "password",
        }),
      ).rejects.toMatchObject({
        statusCode: 409,
        message: "Email is already registered",
      });
      expect(userModel.findOne).toHaveBeenCalledWith({
        email: "ada@example.com",
      });
      expect(userModel.create).not.toHaveBeenCalled();
    });

    it("creates a user and omits password hashes from the result", async () => {
      const user = createUser();
      userModel.findOne.mockResolvedValue(null);
      userModel.create.mockResolvedValue(user);

      const result = await registerService({
        firstName: "Ada",
        lastName: "Lovelace",
        email: "ada@example.com",
        password: "password",
      });

      expect(userModel.create).toHaveBeenCalledWith({
        firstName: "Ada",
        lastName: "Lovelace",
        email: "ada@example.com",
        hashedPassword: "password",
      });
      expect(result).toEqual({
        _id: "user-id",
        firstName: "Ada",
        lastName: "Lovelace",
      });
    });
  });

  describe("loginService", () => {
    it("validates required credentials", async () => {
      await expect(loginService({ email: "", password: "password" })).rejects
        .toMatchObject({
          statusCode: 400,
          message: "All fields are required",
        });
    });

    it("returns a generic authentication error when user is missing", async () => {
      userModel.findOne.mockReturnValue({
        select: vi.fn().mockResolvedValue(null),
      });

      await expect(
        loginService({ email: "ada@example.com", password: "password" }),
      ).rejects.toMatchObject({
        statusCode: 401,
        message: "Invalid email or password",
      });
    });

    it("returns a generic authentication error when password does not match", async () => {
      const user = createUser({
        comparePassword: vi.fn().mockResolvedValue(false),
      });
      userModel.findOne.mockReturnValue({
        select: vi.fn().mockResolvedValue(user),
      });

      await expect(
        loginService({ email: "ada@example.com", password: "wrong-password" }),
      ).rejects.toMatchObject({
        statusCode: 401,
        message: "Invalid email or password",
      });
      expect(user.comparePassword).toHaveBeenCalledWith("wrong-password");
      expect(userModel.updateOne).not.toHaveBeenCalled();
    });

    it("authenticates and returns the user without password hashes", async () => {
      const user = createUser();
      const select = vi.fn().mockResolvedValue(user);
      userModel.findOne.mockReturnValue({ select });

      const result = await loginService({
        email: " ada@example.com ",
        password: "password",
      });

      expect(userModel.findOne).toHaveBeenCalledWith({
        email: "ada@example.com",
      });
      expect(select).toHaveBeenCalledWith("+hashedPassword +hashed_password");
      expect(user.comparePassword).toHaveBeenCalledWith("password");
      expect(result).toEqual({
        _id: "user-id",
        firstName: "Ada",
        lastName: "Lovelace",
      });
    });

    it("migrates a legacy password hash after successful login", async () => {
      const user = createUser({
        hashedPassword: undefined,
        hashed_password: "legacy-hash",
      });
      userModel.findOne.mockReturnValue({
        select: vi.fn().mockResolvedValue(user),
      });
      userModel.updateOne.mockResolvedValue({ acknowledged: true });

      await loginService({ email: "ada@example.com", password: "password" });

      expect(userModel.updateOne).toHaveBeenCalledWith(
        { _id: "user-id" },
        {
          $set: { hashedPassword: "legacy-hash" },
          $unset: { hashed_password: "" },
        },
      );
    });
  });

  describe("getCurrentUserService", () => {
    it("returns a user without the password hash", async () => {
      userModel.findById.mockResolvedValue(createUser());

      await expect(getCurrentUserService("user-id")).resolves.toEqual({
        _id: "user-id",
        firstName: "Ada",
        lastName: "Lovelace",
      });
      expect(userModel.findById).toHaveBeenCalledWith("user-id");
    });

    it("throws when the user does not exist", async () => {
      userModel.findById.mockResolvedValue(null);

      await expect(getCurrentUserService("missing-id")).rejects.toMatchObject({
        statusCode: 404,
        message: "User not found",
      });
    });
  });
});
