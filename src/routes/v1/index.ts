/**
 * Node module imports
 */
import { Router } from "express";
const router = Router();

/**
 * Routes
 */
import authRoutes from "./auth";
import userRoutes from "./user";
import blogRoutes from "./blog";
import likeRrotes from "./like";
import commentRoutes from "./comment";
/**
 * Root route
 */
router.get("/", (req, res) => {
  res.status(200).json({ 
    message: "Api is running",
    status: "ok",
    version: '1.0.0',
    docs: "http://docs.blog-api.com",
    timeStamp: new Date().toISOString(),
});
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use('/blogs', blogRoutes);
router.use('/likes', likeRrotes);
router.use('/comments', commentRoutes)


export default router;