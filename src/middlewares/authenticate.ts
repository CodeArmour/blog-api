/**
 * Node modules import
 */
import { JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";

/**
 * Custom modules import
 */
import { logger } from "@/lib/winston";
import { verifyAccessToken } from "@/lib/jwt";

/**
 * Types
 */
import type { Request, Response, NextFunction } from "express";
import type { Types } from "mongoose";

/**
 * @function authenticate
 * @description Middleware to authenticate user using JWT access token
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns {void}
 **/

const authenticate = (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
        res.status(401).json({
            code: 'AuthenticationError',
            message: 'Access denied. No token provided',
        });
        return;
    }
    // Split the "Bearer <token>" string to get the token
    const [_,token] = authHeader.split(' ');
    try {
        // Verify the token and extract the user ID from the payload
        const jwtPayload = verifyAccessToken(token) as { userId: Types.ObjectId };
        
        // Attach the user ID to the request object for further use
        req.userId =  jwtPayload.userId ;

        // Proceed to the next middleware or route handler
        return next();
    
    } catch (error) {
        // Handle token expiration or invalid token error
        if (error instanceof TokenExpiredError) {
            res.status(401).json({
                code: 'AuthenticationError',
                message: 'Access token has expired, reqest a new token with refresh token',
            });
            return;
        }
        // Handle invalid token error
        if (error instanceof JsonWebTokenError) {
            res.status(401).json({
                code: 'AuthenticationError',
                message: 'Invalid access token',
            });
            return;
        }
        
        // Handle other errors
        res.status(500).json({
            code: 'ServerError',
            message: 'Internal server error',
            error: error,
        });

        logger.error('Error during token verification', error);
    }
}

export default authenticate;