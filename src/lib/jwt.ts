/**
 * Node modules import
 */
import jwt from "jsonwebtoken";

/**
 * Custom modules import
 */
import config from "@/config";

/**
 * Types
 */
import { Types } from "mongoose";
import user from "@/models/user";

export const generateAccessToken = (userId: Types.ObjectId): string => {
  return jwt.sign({ userId }, config.JWT_ACCESS_SECRET, {
    expiresIn: config.ACCESS_TOKEN_EXPIRES,
    subject: "accessApi",
  });
};

export const generateRefreshToken = (userId: Types.ObjectId): string => {
  return jwt.sign({ userId }, config.JWT_ACCESS_SECRET, {
    expiresIn: config.REFRESH_TOKEN_EXPIRES,
    subject: "refreshToken",
  });
};

export const verifyAccessToken = ( token: string ) => {
  return jwt.verify(token, config.JWT_ACCESS_SECRET);
};

export const verifyRefreshToken = ( token: string ) => {
  return jwt.verify(token, config.JWT_ACCESS_SECRET);
};
