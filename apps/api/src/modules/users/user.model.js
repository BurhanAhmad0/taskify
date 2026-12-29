// =============================
// User Model
// =============================
import { Schema, model } from "mongoose";
import { hash, compare } from "bcrypt";
import { env } from "../../config/env.js";

const UserSchema = new Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      minlength: [2, "First name must be at least 2 characters"],
      maxlength: [50, "First name cannot exceed 50 characters"],
    },

    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
      minlength: [2, "Last name must be at least 2 characters"],
      maxlength: [50, "Last name cannot exceed 50 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [100, "Email cannot exceed 100 characters"],
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email address",
      ],
    },

    hashedPassword: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      maxlength: [128, "Password cannot exceed 128 characters"],
      select: false,
    },

    hashed_password: {
      type: String,
      select: false,
    },
  },
  {
    timestamps: true,
  },
);

// Hashes the password whenever it changes before saving the user.
UserSchema.pre("save", async function () {
  if (this.isModified("hashedPassword"))
    this.hashedPassword = await hash(
      this.hashedPassword,
      env.BCRYPT_SALT_ROUNDS,
    );
});

// Compares a candidate password with the user's stored password hash.
UserSchema.methods.comparePassword = async function (candidatePassword) {
  const passwordHash = this.hashedPassword || this.hashed_password;
  if (!candidatePassword || !passwordHash) {
    return false;
  }

  return await compare(candidatePassword, passwordHash);
};

const UserModel = model("UserModel", UserSchema);
export default UserModel;
// Defines the MongoDB user document and password helpers.
