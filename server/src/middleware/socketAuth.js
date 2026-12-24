
import jwt from "jsonwebtoken";

export const socketAuth = (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const secret = process.env.ACCESS_TOKEN_SECRET;

    if (!secret) {
      console.error("ACCESS_TOKEN_SECRET is missing");
      return next(new Error("Authentication service unavailable"));
    }

    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });

    if (!decoded.userId) {
      return next(new Error("Invalid authentication token"));
    }

    socket.userId = decoded.userId;

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(new Error("Access token expired"));
    }

    return next(new Error("Invalid authentication token"));
  }
};
