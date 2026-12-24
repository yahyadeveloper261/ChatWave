
import express from "express";

import {
  loginLimiter,
  registerLimiter,
  refreshLimiter,
} from "../middleware/rateLimiter.js";

import { validate } from "../middleware/validate.js";

import {
  registerSchema,
  loginSchema,
} from "../validations/authValidation.js";

import {
  registerUser,
  login,
  refreshAccessToken,
  logout,
} from "../controllers/authController.js";

export const authRouter = express.Router();

// Register
authRouter.post(
  "/register",
  registerLimiter,
  validate(registerSchema),
  registerUser
);

// Login
authRouter.post(
  "/login",
  loginLimiter,
  validate(loginSchema),
  login
);

// Refresh Access Token
authRouter.post(
  "/refresh",
  refreshLimiter,
  refreshAccessToken
);

// Logout
authRouter.post(
  "/logout",
  logout
);
