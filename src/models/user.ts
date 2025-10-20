/**
 * Node module imports
 */
import { Schema, model } from "mongoose";
import bcrypt from "bcrypt";

export interface IUser {
  username: string;
  email: string;
  password: string;
  role: "user" | "admin";
  firstName?: string;
  lastName?: string;
  socialLinks?: {
    website?: string;
    facebook?: string;
    x?: string;
    instagram?: string;
    linkedin?: string;
    github?: string;
    youtube?: string;
  };
  bio?: string;
}

const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      maxLength: [20, "Username must be less than 20 characters"],
      unique: [true, "Username must be unique"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      maxLength: [50, "Email msut be less than 50 characters"],
      unique: [true, "Email must be unique"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minLength: [6, "Password must be at least 6 characters"],
      select: false,
    },
    role: {
      type: String,
      required: [true, "Role is required"],
      enum: {
        values: ["user", "admin"],
        message: "{VALUE} is not supported",
      },
      default: "user",
    },
    firstName: {
      type: String,
      maxLength: [30, "First name must be less than 30 characters"],
    },
    lastName: {
      type: String,
      maxLength: [30, "Last name must be less than 30 characters"],
    },
    socialLinks: {
      website: {
        type: String,
        maxLength: [100, "Website URL must be less than 100 characters"],
      },
      facebook: {
        type: String,
        maxLength: [100, "Facebook URL must be less than 100 characters"],
      },
      x: {
        type: String,
        maxLength: [100, "X URL must be less than 100 characters"],
      },
      instagram: {
        type: String,
        maxLength: [100, "Instagram URL must be less than 100 characters"],
      },
      linkedin: {
        type: String,
        maxLength: [100, "LinkedIn URL must be less than 100 characters"],
      },
      github: {
        type: String,
        maxLength: [100, "GitHub URL must be less than 100 characters"],
      },
      youtube: {
        type: String,
        maxLength: [100, "YouTube URL must be less than 100 characters"],
      },
    },
    bio: {
      type: String,
      maxLength: [160, "Bio must be less than 160 characters"],
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
    return;
  }

  this.password = await bcrypt.hash(this.password, 10);
  next();
});

export default model<IUser>("User", userSchema);
