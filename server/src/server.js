
import "dotenv/config";
import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import cookieParser from "cookie-parser";

import Conversation from "./models/Conversation.js";
import Message from "./models/Message.js";
import { Notification } from "./models/Notification.js";

import { dbConnection } from "./config/db.js";
import { authRouter } from "./routes/authRoutes.js";
import { socketAuth } from "./middleware/socketAuth.js";
import { userRouter } from "./routes/userRoutes.js";
import { conversationRouter } from "./routes/conversationRoutes.js";
import { messageRouter } from "./routes/messageRoutes.js";
import { notificationRouter } from "./routes/notificationRoutes.js";

const app = express();

// CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  })
);

// Express Middleware
app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api", authRouter);
app.use("/api", userRouter);
app.use("/api", conversationRouter);
app.use("/api", messageRouter);
app.use("/api", notificationRouter);

// Static Files
app.use(express.static("public"));

// HTTP Server
const server = http.createServer(app);

// Socket.io Server
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Make Socket.IO accessible in controllers
app.set("io", io);

// Socket Authentication
io.use(socketAuth);

// Online Users
const onlineUsers = new Map();

// Socket Connection
io.on("connection", (socket) => {
  const userId = socket.userId.toString();

  console.log("Authenticated User:", userId);
  console.log("Socket Connected:", socket.id);

  // PERSONAL NOTIFICATION ROOM
  socket.join(userId);

  // ONLINE STATUS
  if (!onlineUsers.has(userId)) {
    onlineUsers.set(userId, new Set());
  }

  onlineUsers.get(userId).add(socket.id);

  if (onlineUsers.get(userId).size === 1) {
    socket.broadcast.emit("userOnline", { userId });
  }

  // JOIN CONVERSATION
  socket.on("joinConversation", async (conversationId, callback) => {
    try {
      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: socket.userId,
      });

      if (!conversation) {
        return callback?.({
          success: false,
          message: "Conversation not found or access denied",
        });
      }

      const roomId = conversation._id.toString();

      socket.join(roomId);

      return callback?.({
        success: true,
        message: "Joined conversation successfully",
        roomId,
      });
    } catch (error) {
      console.log("Join Room Error:", error.message);

      return callback?.({
        success: false,
        message: "Unable to join conversation",
      });
    }
  });

  // GET ONLINE USERS
  socket.on("getOnlineUsers", async (callback) => {
    try {
      const conversations = await Conversation.find({
        participants: socket.userId,
      }).select("participants");

      const participantIds = new Set();

      conversations.forEach((conversation) => {
        conversation.participants.forEach((participant) => {
          participantIds.add(participant.toString());
        });
      });

      const users = [...participantIds].filter((id) =>
        onlineUsers.has(id)
      );

      return callback?.({
        success: true,
        users,
      });
    } catch (error) {
      console.log("Get Online Users Error:", error.message);

      return callback?.({
        success: false,
        message: "Unable to get online users",
      });
    }
  });

  // SEND MESSAGE
  socket.on("sendMessage", async (data, callback) => {
    try {
      const { conversationId, text, image } = data || {};

      if (!conversationId || (!text?.trim() && !image)) {
        return callback?.({
          success: false,
          message: "Message content required",
        });
      }

      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: socket.userId,
      });

      if (!conversation) {
        return callback?.({
          success: false,
          message: "Conversation access denied",
        });
      }

      const roomId = conversation._id.toString();

      if (!socket.rooms.has(roomId)) {
        return callback?.({
          success: false,
          message: "Join conversation first",
        });
      }

      // SAVE MESSAGE
      const newMessage = await Message.create({
        conversation: conversation._id,
        sender: socket.userId,
        text: text?.trim() || "",
        image: image || "",
        seenBy: [socket.userId],
      });

      // UPDATE LAST MESSAGE
      conversation.lastMessage = newMessage._id;
      await conversation.save();

      // POPULATE SENDER
      const populatedMessage = await Message.findById(
        newMessage._id
      ).populate("sender", "name email profilePicture");

      // EMIT MESSAGE TO CONVERSATION
      io.to(roomId).emit("receiveMessage", populatedMessage);

      // CREATE REAL-TIME NOTIFICATIONS
      try {
        const recipients = conversation.participants.filter(
          (participantId) =>
            participantId.toString() !== userId
        );

        if (recipients.length > 0) {
          const createdNotifications =
            await Notification.insertMany(
              recipients.map((recipientId) => ({
                recipient: recipientId,
                sender: socket.userId,
                type: "message",
                conversation: conversation._id,
                message: newMessage._id,
              }))
            );

          // Populate sender information
          await Notification.populate(createdNotifications, {
            path: "sender",
            select: "name email profilePicture",
          });

          // Emit notification to recipient's personal room
          createdNotifications.forEach((notification) => {
            io.to(notification.recipient.toString()).emit(
              "newNotification",
              notification
            );
          });

          console.log("REAL-TIME NOTIFICATIONS SENT");
        }
      } catch (notificationError) {
        console.log(
          "Notification Creation Error:",
          notificationError.message
        );
      }

      return callback?.({
        success: true,
        message: "Message sent successfully",
        data: populatedMessage,
      });
    } catch (error) {
      console.log("Send Message Error:", error.message);

      return callback?.({
        success: false,
        message: "Message sending failed",
      });
    }
  });

  // TYPING
  socket.on("typing", async ({ conversationId } = {}) => {
    try {
      console.log("TYPING EVENT RECEIVED:", {
        conversationId,
        userId: socket.userId,
      });

      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: socket.userId,
      });

      if (!conversation) {
        console.log("Conversation not found");
        return;
      }

      const roomId = conversation._id.toString();

      if (!socket.rooms.has(roomId)) {
        console.log("Socket is not in conversation room");
        return;
      }

      socket.to(roomId).emit("typing", {
        conversationId,
        userId: socket.userId,
      });

      console.log("TYPING EVENT BROADCASTED:", roomId);
    } catch (error) {
      console.log("Typing Error:", error.message);
    }
  });

  // STOP TYPING
  socket.on("stopTyping", async ({ conversationId } = {}) => {
    try {
      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: socket.userId,
      });

      if (!conversation) return;

      const roomId = conversation._id.toString();

      if (!socket.rooms.has(roomId)) return;

      socket.to(roomId).emit("stopTyping", {
        conversationId,
        userId: socket.userId,
      });
    } catch (error) {
      console.log("Stop Typing Error:", error.message);
    }
  });

  // READ RECEIPTS - MARK MESSAGES AS SEEN
  socket.on("markAsSeen", async (data, callback) => {
    try {
      const { conversationId } = data || {};

      if (!conversationId) {
        return callback?.({
          success: false,
          message: "Conversation ID required",
        });
      }

      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: socket.userId,
      });

      if (!conversation) {
        return callback?.({
          success: false,
          message: "Conversation access denied",
        });
      }

      const roomId = conversation._id.toString();

      if (!socket.rooms.has(roomId)) {
        return callback?.({
          success: false,
          message: "Join conversation first",
        });
      }

      // FIND UNREAD MESSAGES
      const unreadMessages = await Message.find({
        conversation: conversation._id,
        sender: { $ne: socket.userId },
        seenBy: { $ne: socket.userId },
      }).select("_id");

      const messageIds = unreadMessages.map((message) =>
        message._id.toString()
      );

      // UPDATE SEEN BY
      if (messageIds.length > 0) {
        await Message.updateMany(
          {
            _id: { $in: messageIds },
          },
          {
            $addToSet: {
              seenBy: socket.userId,
            },
          }
        );

        // NOTIFY OTHER USERS
        socket.to(roomId).emit("messagesSeen", {
          conversationId,
          userId: socket.userId,
          messageIds,
        });
      }

      console.log("MESSAGES MARKED AS SEEN:", {
        conversationId,
        userId: socket.userId,
        messageIds,
      });

      return callback?.({
        success: true,
        message: "Messages marked as seen",
        messageIds,
      });
    } catch (error) {
      console.log("Mark As Seen Error:", error.message);

      return callback?.({
        success: false,
        message: "Unable to mark messages as seen",
      });
    }
  });

  // DISCONNECT / OFFLINE
  socket.on("disconnect", () => {
    console.log("User Disconnected:", userId);

    const userSockets = onlineUsers.get(userId);

    if (userSockets) {
      userSockets.delete(socket.id);

      if (userSockets.size === 0) {
        onlineUsers.delete(userId);

        socket.broadcast.emit("userOffline", {
          userId,
        });
      }
    }
  });
});

// START SERVER
const startServer = async () => {
  try {
    await dbConnection();

    const port = process.env.PORT || 5000;

    server.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.log("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
