
import express from "express";

import { authMiddleware } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

import {
  searchUsers,
  getMyProfile,
  updateMyProfile,
  uploadProfilePicture,
  removeProfilePicture,
} from "../controllers/userController.js";

export const userRouter = express.Router();

// Search users
userRouter.get(
  "/users/search",
  authMiddleware,
  searchUsers
);

// Get my profile
userRouter.get(
  "/users/profile",
  authMiddleware,
  getMyProfile
);

// Update profile name
userRouter.put(
  "/users/profile",
  authMiddleware,
  updateMyProfile
);

// Upload / Update profile picture
userRouter.put(
  "/users/profile/picture",
  authMiddleware,
  upload.single("profilePicture"),
  uploadProfilePicture
);

// Remove profile picture
userRouter.delete(
  "/users/profile/picture",
  authMiddleware,
  removeProfilePicture
);
