// =============================
// Authentication Controllers
// =============================

import {
  loginService,
  registerService,
  getCurrentUserService,
} from "./auth.service.js";
import { sendError } from "../../utils/error.js";
import { Response } from "../../utils/response.js";
import { sendValidationErrors } from "../../utils/response.js";
import { validateCreateUser, validateLoginUser } from "./auth.validation.js";
import { env } from "../../config/env.js";
import jwt from "jsonwebtoken";


// Validates registration data, creates the user, and issues tokens.
export const register = async (req, res) => {
  try {
    const errors = validateCreateUser(req.body);

    if (Object.keys(errors).length > 0) {
      return sendValidationErrors(res, errors);
    }

    const user = await registerService({
      firstName: req.body.firstName.trim(),
      lastName: req.body.lastName.trim(),
      email: req.body.email.trim(),
      password: req.body.password,
    });

    const accessToken = jwt.sign({ userId: user._id }, env.JWT_ACCESS_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    });

    const refreshToken = jwt.sign(
      { userId: user._id },
      env.JWT_REFRESH_SECRET,
      {
        expiresIn: env.JWT_REFRESH_EXPIRES_IN,
      },
    );

    res
      .status(201)
      .cookie("token", refreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        secure: true,
        sameSite: "none",
        path: "/api/v1/auth",
      })
      .json(
        new Response(201, "User successfully created!", { user, accessToken }),
      );
  } catch (error) {
    sendError(res, error);
  }
};

// Validates login data and issues access and refresh tokens.
export const login = async (req, res) => {
  try {
    const errors = validateLoginUser(req.body);

    if (Object.keys(errors).length > 0) {
      return sendValidationErrors(res, errors);
    }

    const user = await loginService({
      email: req.body.email.trim(),
      password: req.body.password,
    });

    const accessToken = jwt.sign({ userId: user._id }, env.JWT_ACCESS_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    });

    const refreshToken = jwt.sign(
      { userId: user._id },
      env.JWT_REFRESH_SECRET,
      {
        expiresIn: env.JWT_REFRESH_EXPIRES_IN,
      },
    );

    res
      .status(200)
      .cookie("token", refreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        secure: true,
        sameSite: "none",
        path: "/api/v1/auth",
      })
      .json(
        new Response(200, "User successfully logged in!", {
          user,
          accessToken,
        }),
      );
  } catch (error) {
    sendError(res, error);
  }
};

// Validates the refresh cookie and issues a new token pair.
export const refreshToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.token;

    if (!refreshToken) {
      return res.status(401).json(new Response(401, "Refresh token missing"));
    }

    // Verifies the refresh token and sends newly signed tokens on success.
    jwt.verify(
      refreshToken,
      env.JWT_REFRESH_SECRET,
      { algorithms: ["HS256"] },
      (err, decoded) => {
        if (
          err ||
          !decoded ||
          typeof decoded !== "object" ||
          typeof decoded.userId !== "string" ||
          !/^[a-f\d]{24}$/i.test(decoded.userId)
        ) {
          return res
            .status(403)
            .json(new Response(403, "Invalid refresh token"));
        }

        const accessToken = jwt.sign(
          { userId: decoded.userId },
          env.JWT_ACCESS_SECRET,
          { expiresIn: env.JWT_ACCESS_EXPIRES_IN },
        );

        const newRefreshToken = jwt.sign(
          { userId: decoded.userId },
          env.JWT_REFRESH_SECRET,
          {
            expiresIn: env.JWT_REFRESH_EXPIRES_IN,
          },
        );

        res
          .status(200)
          .cookie("token", newRefreshToken, {
            httpOnly: true,
            secure: env.NODE_ENV === "production",
            secure: true,
            sameSite: "none",
            path: "/api/v1/auth",
          })
          .json(
            new Response(200, "Token refreshed successfully!", {
              accessToken,
            }),
          );
      },
    );
  } catch (error) {
    sendError(res, error);
  }
};

// Clears the refresh-token cookie to log the user out.
export const logout = async (req, res) => {
  try {
    res
      .status(200)
      .clearCookie("token", {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        secure: true,
        sameSite: "none",
        path: "/api/v1/auth",
      })
      .json(new Response(200, "User successfully logged out!"));
  } catch (error) {
    sendError(res, error);
  }
};

// Returns the authenticated user's profile.
export const getCurrentUser = async (req, res) => {
  try {
    const user = await getCurrentUserService(req.user.userId);
    res.json(new Response(200, "Current user retrieved!", { user }));
  } catch (error) {
    sendError(res, error);
  }
};
// Handles authentication HTTP requests and responses.
