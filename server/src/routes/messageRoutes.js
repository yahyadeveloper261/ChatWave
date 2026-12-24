
import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

import {
  sendMessage,
  getMessages,
  editMessage,
  deleteMessage,
  markMessagesAsSeen,
  toggleReaction
} from "../controllers/messageController.js";

export const messageRouter = express.Router();

// Send message with optional image
messageRouter.post(
  "/conversations/:conversationId/messages",
  authMiddleware,
  upload.single("image"),
  sendMessage
);

// Get messages
messageRouter.get(
  "/conversations/:conversationId/messages",
  authMiddleware,
  getMessages
);

// Edit message
messageRouter.patch(
  "/messages/:messageId",
  authMiddleware,
  editMessage
);

// Delete message
messageRouter.delete(
  "/messages/:messageId",
  authMiddleware,
  deleteMessage
);

// Mark messages as seen
messageRouter.patch(
  "/conversations/:conversationId/messages/seen",
  authMiddleware,
  markMessagesAsSeen
);

messageRouter.patch(
  "/messages/:messageId/reaction",
  authMiddleware,
  toggleReaction
);