/**
 * Node module imports
 */
import { Router } from "express";
import { body, cookie } from "express-validator";
import bcrypt from "bcrypt";

/**
 * Controllers
 */
import register from "@/controllers/v1/auth/register";
import login from "@/controllers/v1/auth/login";
import refreshToken from "@/controllers/v1/auth/refresh-token";
import logout from "@/controllers/v1/auth/logout";
/**
 * Middlewares
 */
import validationError from "@/middlewares/validationError";
import authenticate from "@/middlewares/authenticate";

/**
 * Models
 */
import User from "@/models/user";

const router = Router();

router.post(
  "/register",
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isLength({ max: 50 })
    .withMessage("Email must be less than 50 characters")
    .isEmail()
    .withMessage("Invalid email address")
    .custom(async (value) => {
      const userExists = await User.exists({ email: value });
      if (userExists) {
        throw new Error("User is already exists");
      }
    }),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long"),
  body("role")
    .optional()
    .isString()
    .withMessage("Role must be string")
    .isIn(["admin", "user"])
    .withMessage("Role must be either admin or user"),
  validationError,
  register
);

router.post(
  "/login",
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isLength({ max: 50 })
    .withMessage("Email must be less than 50 characters")
    .isEmail()
    .withMessage("Invalid email address")
    .custom(async (value) => {
      const userExists = await User.exists({ email: value });
      if (!userExists) {
        throw new Error("User email or password is incorrect");
      }
    }),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long")
    .custom(async (value, { req }) => {
      const { email } = req.body;
      const user = await User.findOne({ email })
        .select("password")
        .lean()
        .exec();

      if (!user) {
        throw new Error("User email or password is incorrect");
      }

      const isMatch = await bcrypt.compare(value, user.password);
      if (!isMatch) {
        throw new Error("User email or password is incorrect");
      }
    }),
  body("role")
    .optional()
    .isString()
    .withMessage("Role must be string")
    .isIn(["admin", "user"])
    .withMessage("Role must be either admin or user"),
  validationError,
  login
);

router.post(
  "/refresh-token",
  cookie("refreshToken")
    .notEmpty()
    .withMessage("Refresh token is required")
    .isJWT()
    .withMessage("Invalid refresh token"),
  validationError,
  refreshToken
);

router.post(
  "/logout",
  authenticate,
  logout
);


export default router;
