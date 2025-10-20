/**
 * Custom modules import
 */
import { logger } from "@/lib/winston";

/**
 * Models
 */
import User from "@/models/user";

/**
 * Types
 */
import type { Request, Response } from "express";



const getUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.params.userId;
        const user = await User.findById(userId).select("-__v").lean().exec();
        if (!user) {
            res.status(404).json({
                code: "UserNotFound",
                message: "User not found",
            });
            return;
        }
        res.status(200).json({
            user,
        });
    } catch (error) {
        res.status(500).json({
            code: "ServerError",
            message: "Internal server error",
            error: error,
        });
        logger.error("Error while getting user", error);
    }
}

export default getUser;