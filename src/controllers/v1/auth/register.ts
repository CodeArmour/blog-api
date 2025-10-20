/**
 * Custom modules imports
 */
import { generateAccessToken, generateRefreshToken } from "@/lib/jwt";
import { logger } from "@/lib/winston";
import config from "@/config";
import { generateRandomUsername } from "@/utils";

/**
 * Models
 */
import User from "@/models/user";
import Token from "@/models/token"

/**
 * Types
 */
import type { Request, Response } from "express";
import user, { IUser } from "@/models/user";

type UserData = Pick<IUser, "email" | "password" | "role">;

const register = async (req: Request, res: Response): Promise<void> => {
  const { email, password, role } = req.body as UserData;

  if (role === 'admin' && !config.WHITELIST_ADMINS_MAILS.includes(email)){
    res.status(403).json({
      code: 'AuthoraizationError',
      message: 'You cannot register as admin'
    });
    logger.warn(`User with email ${email} tried to register as and admin but is not in the whitelist`);
    return;

  }

  try {
    const username = generateRandomUsername();
    const newUser = await User.create({
      username,
      email,
      password,
      role,
    });

    // Generate access and refresh tokens for new user
    const accessToken = generateAccessToken(newUser._id);
    const refreshToken = generateRefreshToken(newUser._id);

    // Store refresh token in db
    await Token.create({ token: refreshToken, userId:newUser._id });
    logger.info('Refresh tokrn created for users', {
      userId: newUser._id,
      token: refreshToken
    });


    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: config.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.status(201).json({
      user: {
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
      accessToken,
    });
    logger.info(
      "New user registered", {
        username: newUser.username,
        email: newUser.email,
        role: newUser.role
      }
    );
  } catch (error) {
    res.status(500).json({
      code: "ServerError",
      message: "Internal server error",
      error: error,
    });

    logger.error("Error during user registration:", error);
  }
};

export default register;
