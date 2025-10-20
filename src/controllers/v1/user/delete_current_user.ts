/**
 * Node modules
 */
import { v2 as cloudinary } from 'cloudinary';

/**
 * Custom modules import
 */
import { logger } from "@/lib/winston";

/**
 * Models import
 */
import User from "@/models/user";
import Blog from '@/models/blog';

/**
 * Types import
 */
import type { Request, Response } from "express"

const deleteCurrentUser = async ( req: Request,res: Response ): Promise<void> => {
    const userId = req.userId;
    try {
        const userExists = await User.exists({ _id: userId });
            if (!userExists) {
              res.status(404).json({
                code: "NotFound", 
                message: "User not found",
              });
              return;
            }
        
            const blogs = await Blog.find({ author: userId })
              .select("banner.publicId")
              .lean()
              .exec();
        
            
            const publicIds = blogs
              .filter(blog => blog.banner?.publicId)
              .map(blog => blog.banner.publicId);
        
           if (publicIds.length > 0) {
              try {
                await cloudinary.api.delete_resources(publicIds);
                logger.info("Blog banners deleted from Cloudinary", {
                  count: publicIds.length,
                  publicIds,
                });
              } catch (cloudinaryError) {
                logger.warn("Failed to delete some images from Cloudinary", {
                  error: cloudinaryError,
                  publicIds,
                });
                // Continue with deletion even if Cloudinary fails
              }
            }
        
            // Delete blogs and user
            await Blog.deleteMany({ author: userId });
            await User.deleteOne({ _id: userId });
        
            logger.info("User and associated blogs deleted successfully", {
              userId,
              blogCount: blogs.length,
              imageCount: publicIds.length,
            });
        
            res.sendStatus(204);
    } catch (error) {
        res.status(500).json({
            code: "ServerError",
            message: "Internal server error",
            error: error,
        });
        logger.error("Error while deleting current user", error);
    }
}


export default deleteCurrentUser;



