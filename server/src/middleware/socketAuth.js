
import jwt from "jsonwebtoken";

export const socketAuth = (socket, next) => {
  try {
    // Frontend se token receive karna
    const token = socket.handshake.auth.token;

    // Token check
    if (!token) {
      return next(new Error("Authentication required"));
    }

    // JWT verify
    const decoded = jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET
    );

    // User ID socket mein save karna
    socket.userId = decoded.userId;

    // Connection allow
    next();

  } catch (error) {
    next(new Error("Invalid or expired token"));
  }
};
