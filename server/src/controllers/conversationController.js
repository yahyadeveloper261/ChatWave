import { User } from "../models/User.js";
import Conversation from "../models/Conversation.js";
export const createConversation = async (req, res) => {
  try {
    const { receiverId } = req.body;
    const senderId = req.user._id;

    if (!receiverId) {
      return res.status(400).json({
        success: false,
        message: "Receiver ID is required",
      });
    }

    if (senderId.toString() === receiverId) {
      return res.status(400).json({
        success: false,
        message: "You cannot create a conversation with yourself",
      });
    }

    // Check if receiver exists in database
    const receiverExists = await User.findById(receiverId);

    if (!receiverExists) {
      return res.status(404).json({
        success: false,
        message: "Receiver not found",
      });
    }

    // Check existing one-to-one conversation
    let conversation = await Conversation.findOne({
      isGroup: false,
      participants: { $all: [senderId, receiverId], $size: 2 },
    }).populate("participants", "name email profilePicture");

    if (conversation) {
      return res.status(200).json({
        success: true,
        message: "Conversation already exists",
        conversation,
      });
    }

    conversation = await Conversation.create({
      participants: [senderId, receiverId],
      isGroup: false,
    });

    await conversation.populate(
      "participants",
      "name email profilePicture"
    );

    return res.status(201).json({
      success: true,
      message: "Conversation created successfully",
      conversation,
    });
  } catch (error) {
    console.log("Create Conversation Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const createGroupConversation = async (req, res) => {
  try {
    const { groupName, participants } = req.body;
    const adminId = req.user._id;

    if (!groupName || !participants || participants.length < 1) {
      return res.status(400).json({
        success: false,
        message: "Group name and members are required",
      });
    }

    // Add logged-in user automatically
    const allParticipants = [
      ...new Set([
        adminId.toString(),
        ...participants.map((id) => id.toString()),
      ]),
    ];

    // Check all users exist
    const users = await User.find({
      _id: { $in: allParticipants },
    });

    if (users.length !== allParticipants.length) {
      return res.status(404).json({
        success: false,
        message: "One or more users not found",
      });
    }

    // Create group conversation
    const conversation = await Conversation.create({
      participants: allParticipants,
      isGroup: true,
      groupName,
      groupAdmin: adminId,
    });

    await conversation.populate(
      "participants",
      "name email profilePicture"
    );

    return res.status(201).json({
      success: true,
      message: "Group conversation created successfully",
      conversation,
    });
  } catch (error) {
    console.log("Create Group Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


export const getMyConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    const conversations = await Conversation.find({
      participants: userId,
    })
      .populate("participants", "name email profilePicture")
      .populate({
        path: "lastMessage",
        select: "content sender createdAt",
      })
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: conversations.length,
      conversations,
    });
  } catch (error) {
    console.log("Get My Conversations Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const getConversationById = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user._id;

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: userId,
    })
      .populate("participants", "name email profilePicture")
      .populate({
        path: "lastMessage",
        select: "content sender createdAt",
      });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    return res.status(200).json({
      success: true,
      conversation,
    });
  } catch (error) {
    console.log("Get Conversation Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const deleteConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user._id;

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

    // Only group admin can delete a group
    if (
      conversation.isGroup &&
      conversation.groupAdmin.toString() !== userId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Only group admin can delete this conversation",
      });
    }

    await conversation.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Conversation deleted successfully",
    });
  } catch (error) {
    console.log("Delete Conversation Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


export const addGroupMember = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { userId } = req.body;
    const adminId = req.user._id;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation || !conversation.isGroup) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    if (conversation.groupAdmin.toString() !== adminId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only group admin can add members",
      });
    }

    const userExists = await User.findById(userId);

    if (!userExists) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const alreadyMember = conversation.participants.some(
      (id) => id.toString() === userId
    );

    if (alreadyMember) {
      return res.status(409).json({
        success: false,
        message: "User is already a group member",
      });
    }

    conversation.participants.push(userId);
    await conversation.save();

    await conversation.populate(
      "participants",
      "name email profilePicture"
    );

    return res.status(200).json({
      success: true,
      message: "Member added successfully",
      conversation,
    });
  } catch (error) {
    console.log("Add Group Member Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


export const removeGroupMember = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { userId } = req.body;
    const adminId = req.user._id;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation || !conversation.isGroup) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    if (conversation.groupAdmin.toString() !== adminId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only group admin can remove members",
      });
    }

    if (userId === adminId.toString()) {
      return res.status(400).json({
        success: false,
        message: "Admin cannot remove themselves",
      });
    }

    const isMember = conversation.participants.some(
      (id) => id.toString() === userId
    );

    if (!isMember) {
      return res.status(404).json({
        success: false,
        message: "User is not a group member",
      });
    }

    conversation.participants = conversation.participants.filter(
      (id) => id.toString() !== userId
    );

    await conversation.save();

    return res.status(200).json({
      success: true,
      message: "Member removed successfully",
      conversation,
    });
  } catch (error) {
    console.log("Remove Group Member Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


export const leaveGroup = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user._id;

    const conversation = await Conversation.findById(conversationId);

    if (!conversation || !conversation.isGroup) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    if (conversation.groupAdmin.toString() === userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Admin must transfer admin rights before leaving",
      });
    }

    const isMember = conversation.participants.some(
      (id) => id.toString() === userId.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: "You are not a group member",
      });
    }

    conversation.participants = conversation.participants.filter(
      (id) => id.toString() !== userId.toString()
    );

    await conversation.save();

    return res.status(200).json({
      success: true,
      message: "You left the group successfully",
    });
  } catch (error) {
    console.log("Leave Group Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


export const updateGroup = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { groupName } = req.body;
    const adminId = req.user._id;

    if (!groupName || !groupName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Group name is required",
      });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation || !conversation.isGroup) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    if (conversation.groupAdmin.toString() !== adminId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only group admin can update group",
      });
    }

    conversation.groupName = groupName.trim();

    await conversation.save();

    return res.status(200).json({
      success: true,
      message: "Group updated successfully",
      conversation,
    });
  } catch (error) {
    console.log("Update Group Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
