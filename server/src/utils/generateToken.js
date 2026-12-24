
import jwt from "jsonwebtoken";

export const generateToken = ({ userId, role }) => {
  const accessSecret = process.env.ACCESS_TOKEN_SECRET;
  const refreshSecret = process.env.REFRESH_TOKEN_SECRET;

  if (!accessSecret || !refreshSecret) {
    throw new Error("JWT secrets are missing");
  }

  const accessToken = jwt.sign(
    { userId, role },
    accessSecret,
    {
      expiresIn: "30m",
      algorithm: "HS256",
    }
  );

  const refreshToken = jwt.sign(
    { userId },
    refreshSecret,
    {
      expiresIn: "7d",
      algorithm: "HS256",
    }
  );

  return { accessToken, refreshToken };
};
