// =============================
// Auth Middleware
// =============================
import { env } from "../config/env.js";
import jwt from "jsonwebtoken";
import { isObjectIdOrHexString } from "mongoose";

// Verifies the bearer token and attaches its user claims to the request.
export const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const tokenMatch =
    typeof authHeader === "string" && /^Bearer\s+([^\s]+)$/i.exec(authHeader);

  if (!tokenMatch || tokenMatch[1].length > 8192) {
    return res
      .status(401)
      .json({ message: "Authorization header missing or malformed" });
  }

  let decoded;
  try {
    decoded = jwt.verify(tokenMatch[1], env.JWT_ACCESS_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  if (
    !decoded ||
    typeof decoded !== "object" ||
    typeof decoded.userId !== "string" ||
    !isObjectIdOrHexString(decoded.userId)
  ) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  req.user = { userId: decoded.userId };
  return next();
};
// Authenticates protected API requests with bearer tokens.
