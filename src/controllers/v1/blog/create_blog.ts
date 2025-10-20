/**
 * Node modules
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

/**
 * Types import
 */
import type { Request, Response } from "express";
import type { IBlog } from '@/models/blog';
import { blob } from 'stream/consumers';

type BlogData = Pick<IBlog, 'title' | 'content' | 'banner' | 'status'>

/**
 * Purify the blog content
 */
const window = new JSDOM('').window;
const purify = DOMPurify(window);

const createBlog = async (
    req: Request, res: Response
): Promise<void> => {
    try {
        const {
            title, content, banner, status
        } = req.body as BlogData;
        const userId = req.userId;
        const cleanContent = purify.sanitize(content);

        const newBlog = await  Blog.create({
            title,
            author: userId,
            content: cleanContent,
            banner,
            status,
        });
        logger.info('New blog created', newBlog);

        res.status(201).json({
            blog: newBlog,
        });

    }catch (error) {
        res.status(500).json({
            code: "ServerError",
            message: "Internal server error",
            error: error,
        });
        logger.error("Error while creating blog", error);
    }
}

export default createBlog;