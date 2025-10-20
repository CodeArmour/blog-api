/**
 * Custom Modules Import
 */

import { generateAccessToken, generateRefreshToken } from "@/lib/jwt";
import { logger } from "@/lib/winston";
import config from "@/config";

/**
 * Models
 */
import User from "@/models/user";
import Token from "@/models/token";

/**
 * Types
 */
import type { Request, Response } from "express";
import type { IUser } from "@/models/user";

type UserData = Pick<IUser, "email" | "password">;
const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email} = req.body as UserData;

    const user = await User.findOne({ email})
    .select('username email password role')
    .lean()
    .exec();

    if (!user) {
        res.status(404).json({
            code: "NotFound",
            message: "User not found",
        });
        return;
    }
    

    // Generate access and refresh tokens for new user
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Store refresh token in db
    await Token.create({ token: refreshToken, userId: user._id });
    logger.info("Refresh tokrn created for users", {
      userId: user._id,
      token: refreshToken,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: config.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.status(201).json({
      user: {
        username: user.username,
        email: user.email,
        role: user.role,
      },
      accessToken,
    });
    logger.info("New user registered", {
      username: user.username,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    res.status(500).json({
      code: "ServerError",
      message: "Internal server error",
      error: error,
    });

    logger.error("Error during user registration:", error);
  }
};

export default login;
