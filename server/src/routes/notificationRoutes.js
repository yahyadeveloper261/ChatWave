
import express from "express";

import { authMiddleware } from "../middleware/authMiddleware.js";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../controllers/notificationController.js";

export const notificationRouter = express.Router();

// Get all notifications
notificationRouter.get(
  "/notifications",
  authMiddleware,
  getNotifications
);

// Mark single notification as read
notificationRouter.patch(
  "/notifications/:notificationId/read",
  authMiddleware,
  markNotificationAsRead
);

// Mark all notifications as read
notificationRouter.patch(
  "/notifications/read-all",
  authMiddleware,
  markAllNotificationsAsRead
);

// Delete notification
notificationRouter.delete(
  "/notifications/:notificationId",
  authMiddleware,
  deleteNotification
);
