
import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";
import { Notification } from "../models/Notification.js";
import { uploadToCloudinary } from "../utils/uploadCloudinary.js";
import mongoose from "mongoose";

// 1. Send Message
export const sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { text } = req.body;
    const senderId = req.user._id;

    // Validate conversation ID
    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    // Validate message content
    if (text !== undefined && typeof text !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid message text",
      });
    }

    if ((!text || !text.trim()) && !req.file) {
      return res.status(400).json({
        success: false,
        message: "Message text or image is required",
      });
    }

    // Check conversation membership
    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: senderId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    // Upload image to Cloudinary if provided
    let imageUrl = "";

    if (req.file) {
      const uploadedImage = await uploadToCloudinary(
        req.file.buffer
      );

      imageUrl = uploadedImage.secure_url;
    }

    // Save message in MongoDB
    const message = await Message.create({
      conversation: conversationId,
      sender: senderId,
      text: text?.trim() || "",
      image: imageUrl,
      seenBy: [senderId],
    });

    conversation.lastMessage = message._id;
    await conversation.save();

    // CREATE NOTIFICATIONS
const recipients = conversation.participants.filter(
  (participantId) =>
    participantId.toString() !== senderId.toString()
);

try {
  await Notification.insertMany(
    recipients.map((recipientId) => ({
      recipient: recipientId,
      sender: senderId,
      type: "message",
      conversation: conversation._id,
      message: message._id,
    }))
  );

  console.log("Notifications created successfully");

} catch (notificationError) {
  console.log(
    "Notification Creation Error:",
    notificationError.message
  );
}

    await message.populate(
      "sender",
      "name email profilePicture"
    );

    // Broadcast message in real-time
const io = req.app.get("io");

if (io) {
  io.to(conversationId).emit("receiveMessage", message);
}

    return res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: message,
    });

  } catch (error) {
    console.log("Send Message Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};



// 2. Get Messages with Cursor Pagination
export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { before } = req.query;
    const limit = 20;

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    const query = {
      conversation: conversationId,
    };

    if (before) {
      if (!mongoose.Types.ObjectId.isValid(before)) {
        return res.status(400).json({
          success: false,
          message: "Invalid cursor",
        });
      }

      const cursorMessage = await Message.findOne({
        _id: before,
        conversation: conversationId,
      }).select("createdAt");

      if (!cursorMessage) {
        return res.status(400).json({
          success: false,
          message: "Invalid cursor",
        });
      }

      query.$or = [
        {
          createdAt: { $lt: cursorMessage.createdAt },
        },
        {
          createdAt: cursorMessage.createdAt,
          _id: { $lt: cursorMessage._id },
        },
      ];
    }

    const messages = await Message.find(query)
      .populate("sender", "name email profilePicture")
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit + 1);

    const hasMore = messages.length > limit;

    if (hasMore) {
      messages.pop();
    }

    const nextCursor =
      hasMore && messages.length > 0
        ? messages[messages.length - 1]._id
        : null;

    messages.reverse();

    return res.status(200).json({
      success: true,
      message: "Messages fetched successfully",
      count: messages.length,
      hasMore,
      nextCursor,
      messages,
    });
  } catch (error) {
    console.log("Get Messages Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


// 3. Edit Message
export const editMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { text } = req.body;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID",
      });
    }

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message text is required",
      });
    }

    const message = await Message.findOne({
      _id: messageId,
      sender: userId,
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found or you are not authorized",
      });
    }

    message.text = text.trim();
    await message.save();

    await message.populate("sender", "name email profilePicture");

    return res.status(200).json({
      success: true,
      message: "Message updated successfully",
      data: message,
    });
  } catch (error) {
    console.log("Edit Message Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


// 4. Delete Message
export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID",
      });
    }

    const message = await Message.findOne({
      _id: messageId,
      sender: userId,
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found or you are not authorized",
      });
    }

    const conversationId = message.conversation;

    await message.deleteOne();

    const conversation = await Conversation.findById(conversationId);

    if (
      conversation &&
      conversation.lastMessage?.toString() === messageId
    ) {
      const latestMessage = await Message.findOne({
        conversation: conversationId,
      }).sort({ createdAt: -1, _id: -1 });

      conversation.lastMessage = latestMessage?._id || null;
      await conversation.save();
    }

    return res.status(200).json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (error) {
    console.log("Delete Message Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


// 5. Mark Messages as Seen
export const markMessagesAsSeen = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: userId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    const unseenMessages = await Message.find({
      conversation: conversationId,
      sender: { $ne: userId },
      seenBy: { $ne: userId },
    }).select("_id");

    const messageIds = unseenMessages.map(
      (message) => message._id
    );

    if (messageIds.length > 0) {
      await Message.updateMany(
        { _id: { $in: messageIds } },
        { $addToSet: { seenBy: userId } }
      );
    }

    return res.status(200).json({
      success: true,
      message: "Messages marked as seen",
      count: messageIds.length,
      messageIds,
    });
  } catch (error) {
    console.log("Mark Messages Seen Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// 6. Toggle Emoji Reaction
export const toggleReaction = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { emoji } = req.body;
    const userId = req.user._id;

    const allowedEmojis = ["❤️", "😂", "😮", "😢", "👍", "🔥"];

    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID",
      });
    }

    if (!allowedEmojis.includes(emoji)) {
      return res.status(400).json({
        success: false,
        message: "Invalid emoji",
      });
    }

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    // Check conversation membership
    const conversation = await Conversation.findOne({
      _id: message.conversation,
      participants: userId,
    });

    if (!conversation) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    const existingReaction = message.reactions.find(
      (reaction) =>
        reaction.user.toString() === userId.toString()
    );

    if (existingReaction) {
      if (existingReaction.emoji === emoji) {
        // Same emoji clicked: remove reaction
        message.reactions = message.reactions.filter(
          (reaction) =>
            reaction.user.toString() !== userId.toString()
        );
      } else {
        // Different emoji clicked: update reaction
        existingReaction.emoji = emoji;
      }
    } else {
      // Add new reaction
      message.reactions.push({
        user: userId,
        emoji,
      });
    }

    await message.save();

    return res.status(200).json({
      success: true,
      message: "Reaction updated successfully",
      data: message.reactions,
    });
  } catch (error) {
    console.log("Toggle Reaction Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
