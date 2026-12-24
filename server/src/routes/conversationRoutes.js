
import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";

import {
  createConversation,
  createGroupConversation,
  getMyConversations,
  getConversationById,
  deleteConversation,
  addGroupMember,
  removeGroupMember,
  leaveGroup,
  updateGroup,
} from "../controllers/conversationController.js";

export const conversationRouter = express.Router();

// Create one-to-one conversation
conversationRouter.post(
  "/conversations",
  authMiddleware,
  createConversation
);

// Create group conversation
conversationRouter.post(
  "/conversations/group",
  authMiddleware,
  createGroupConversation
);

// Get logged-in user's conversations
conversationRouter.get(
  "/conversations",
  authMiddleware,
  getMyConversations
);

// Get specific conversation
conversationRouter.get(
  "/conversations/:conversationId",
  authMiddleware,
  getConversationById
);

// Delete conversation
conversationRouter.delete(
  "/conversations/:conversationId",
  authMiddleware,
  deleteConversation
);

// Add group member
conversationRouter.post(
  "/conversations/:conversationId/members",
  authMiddleware,
  addGroupMember
);

// Remove group member
conversationRouter.delete(
  "/conversations/:conversationId/members",
  authMiddleware,
  removeGroupMember
);

// Leave group
conversationRouter.post(
  "/conversations/:conversationId/leave",
  authMiddleware,
  leaveGroup
);

// Update group name
conversationRouter.patch(
  "/conversations/:conversationId",
  authMiddleware,
  updateGroup
);
