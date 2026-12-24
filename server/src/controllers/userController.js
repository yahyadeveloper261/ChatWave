
import { User } from "../models/User.js";
import cloudinary from "../config/cloudinary.js";

import {
  uploadProfileToCloudinary,
} from "../utils/uploadProfileToCloudinary.js";

// Helper: Get Cloudinary Public ID
const getPublicId = (imageUrl) => {
  if (!imageUrl) return null;

  const parts = imageUrl.split("/upload/");

  if (parts.length < 2) return null;

  return parts[1]
    .replace(/^v\d+\//, "")
    .replace(/\.[^/.]+$/, "");
};

// Search Users
export const searchUsers = async (req, res) => {
  try {
    const { search } = req.query;

    if (!search) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const users = await User.find({
      _id: { $ne: req.user._id },
      $or: [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ],
    }).select("-password -refreshTokenHash");

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.log("Search Users Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Get My Profile
export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "-password -refreshTokenHash"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.log("Get Profile Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Update My Profile
export const updateMyProfile = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name: name.trim() },
      { new: true, runValidators: true }
    ).select("-password -refreshTokenHash");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    console.log("Update Profile Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Upload / Update Profile Picture
export const uploadProfilePicture = async (req, res) => {
  let newPublicId = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Profile picture is required",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Upload new profile picture
    const result = await uploadProfileToCloudinary(req.file.buffer);

    newPublicId = result.public_id;

    const oldPublicId = getPublicId(user.profilePicture);

    // Save new image URL
    user.profilePicture = result.secure_url;

    await user.save();

    // Delete old image from Cloudinary
    if (oldPublicId && oldPublicId !== newPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId);
      } catch (deleteError) {
        console.log(
          "Old Profile Picture Delete Error:",
          deleteError.message
        );
      }
    }

    const updatedUser = await User.findById(user._id).select(
      "-password -refreshTokenHash"
    );

    return res.status(200).json({
      success: true,
      message: "Profile picture uploaded successfully",
      user: updatedUser,
    });
  } catch (error) {
    // Delete newly uploaded image if database save fails
    if (newPublicId) {
      try {
        await cloudinary.uploader.destroy(newPublicId);
      } catch (cleanupError) {
        console.log("Image Cleanup Error:", cleanupError.message);
      }
    }

    console.log("Upload Profile Picture Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Profile picture upload failed",
    });
  }
};

// Remove Profile Picture
export const removeProfilePicture = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.profilePicture) {
      return res.status(400).json({
        success: false,
        message: "Profile picture already removed",
      });
    }

    const oldPublicId = getPublicId(user.profilePicture);

    // Remove image URL from MongoDB
    user.profilePicture = "";

    await user.save();

    // Delete image from Cloudinary
    if (oldPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId);
      } catch (deleteError) {
        console.log(
          "Profile Picture Delete Error:",
          deleteError.message
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Profile picture removed successfully",
    });
  } catch (error) {
    console.log("Remove Profile Picture Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
