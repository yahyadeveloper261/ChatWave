
import { User } from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { generateToken } from "../utils/generateToken.js";
const hashRefreshToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};
export const registerUser = async (req, res) => {
    try {
        const { name, email, password, profilePicture } = req.body;

        // Check existing email
        const existingEmail = await User.findOne({ email });

        if (existingEmail) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        // Hash password
        const hashPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            name,
            email,
            password: hashPassword,
            profilePicture: profilePicture || ""
        });

        // Success response
        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                profilePicture: user.profilePicture
            }
        });

    } catch (error) {
        console.log("Registration Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

export const refreshAccessToken = async (req, res) => {
  try {
    const oldRefreshToken = req.cookies?.refreshToken;

    if (!oldRefreshToken) {
      return res
        .status(401)
        .json({ message: "Refresh Token missing,login again" });
    }
    const decoded = jwt.verify(
      oldRefreshToken,
      process.env.REFRESH_TOKEN_SECRET,
    );

    const user = await User.findById(decoded.userId).select(
      "+refreshTokenHash",
    );
    if (!user || !user.refreshTokenHash) {
      return res
        .status(401)
        .json({ message: "Invalid Refresh Session,Please login again" });
    }
    const oldHash = hashRefreshToken(oldRefreshToken);
    if (oldHash !== user.refreshTokenHash) {
      return res.status(401).json({ message: "Refresh Token Invalid" });
    }
    const { accessToken, refreshToken: newRefreshToken } = generateToken({
      userId: user._id,
    
    });
    user.refreshTokenHash = hashRefreshToken(newRefreshToken);
    await user.save();

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });
    return res.status(200).json({
      success: true,
      token: accessToken,
    });
  } catch (error) {
    console.log("REFRESH ERROR:", error);
    return res.status(401).json({
      message: "Invalid or expired refresh token. Please login again.",
    });
  }
};


export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" })
    }

     const { accessToken, refreshToken } = generateToken({
      userId: user._id,
     
    });

    user.refreshTokenHash = hashRefreshToken(refreshToken);
    await user.save();

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

     res.status(200).json({
      success: true,
      message: "Login sucessful",
      token: accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
      
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message,
    });
  }
};


export const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
      try {
        const decoded = jwt.verify(
          refreshToken,
          process.env.REFRESH_TOKEN_SECRET,
        );

        const user = await User.findById(decoded.userId).select(
          "+refreshTokenHash",
        );

        if (user) {
          user.refreshTokenHash = null;
          await user.save();
        }
      } catch (error) {
        // Invalid ya expired token ko ignore karo
      }
    }

    const isProduction = process.env.NODE_ENV === "production";

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
};

