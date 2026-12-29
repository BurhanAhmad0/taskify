// =============================
// Authentication Services
// =============================

import UserModel from "../users/user.model.js";
import { createHttpError } from "../../utils/error.js";


// Registers a user after checking required fields and email uniqueness.
export const registerService = async ({
  firstName,
  lastName,
  email,
  password,
}) => {
  if (!firstName || !lastName || !email || !password) {
    throw createHttpError(400, "All fields are required");
  }

  const existingUser = await UserModel.findOne({ email: email.trim() });
  if (existingUser) {
    throw createHttpError(409, "Email is already registered");
  }

  const user = await UserModel.create({
    firstName,
    lastName,
    email,
    hashedPassword: password,
  });

  const userWithoutPassword = user.toObject();
  delete userWithoutPassword.hashedPassword;
  delete userWithoutPassword.hashed_password;

  return userWithoutPassword;
};

// Authenticates a user and returns their profile without the password.
export const loginService = async ({ email, password }) => {
  if (!email || !password) {
    throw createHttpError(400, "All fields are required");
  }

  const user = await UserModel.findOne({ email: email.trim() }).select(
    "+hashedPassword +hashed_password",
  );
  if (!user) {
    throw createHttpError(401, "Invalid email or password");
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw createHttpError(401, "Invalid email or password");
  }

  if (!user.hashedPassword && user.hashed_password) {
    await UserModel.updateOne(
      { _id: user._id },
      {
        $set: { hashedPassword: user.hashed_password },
        $unset: { hashed_password: "" },
      },
    );
  }

  const userWithoutPassword = user.toObject();
  delete userWithoutPassword.hashedPassword;
  delete userWithoutPassword.hashed_password;

  return userWithoutPassword;
};

// Finds a user by ID and returns their profile without the password.
export const getCurrentUserService = async (id) => {
  const user = await UserModel.findById(id);
  if (!user) {
    throw createHttpError(404, "User not found");
  }

  const userWithoutPassword = user.toObject();
  delete userWithoutPassword.hashedPassword;

  return userWithoutPassword;
};
// Implements authentication and user-profile business operations.
