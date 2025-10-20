/**
 * Node Modules
 */
import  DOMPurify  from 'dompurify';
import { JSDOM } from 'jsdom'

/**
 * Custom modules import
 */
import { logger } from "@/lib/winston";

/**
 * Models import
 */
import Blog from '@/models/blog'
import Comment from "@/models/comment";

/**
 * Types import
 */
import type { Request, Response } from "express";
import type { IComment } from '@/models/comment';
import { loadEnvFile } from 'process';

type CommentData = Pick<IComment, 'content'>;

/**
 * Purify the comment content
 */
const window = new JSDOM('').window;
const purify = DOMPurify(window);


const getCommentsByBlog = async (
    req: Request, res: Response
): Promise<void> => {
    const { blogId } = req.params;
    try {
        const blog = await Blog.findById(blogId).select('_id').lean().exec();
        if (!blog) {
            res.status(404).json({
                code: 'NotFound',
                message: 'Blog not found',
            });
            return;
        }

        const allComments = await Comment.find({ blogId }).sort({createdAt: -1}).lean().exec();


        res.status(200).json({
            comments: allComments,
        });

    }catch (error) {
        res.status(500).json({
            code: "ServerError",
            message: "Internal server error",
            error: error,
        });
        logger.error("Error retrieving comments", error);
    }
}

export default getCommentsByBlog;