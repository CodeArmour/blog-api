/**
 * Node module imports
 */

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import compression from "compression";
import helmet from "helmet";
/**
 * Custom module imports
 */
import config from "@/config";
import limiter from "@/lib/express_rate_limit";
import { connectDB, disconnectDB } from "@/lib/mongoose";
import { logger } from "@/lib/winston";

/**
 * Route imports
 */
import v1Routes from "@/routes/v1";
/**
 * Types
 */
import type { CorsOptions } from "cors";
/**
 * Express app setup
 */
const app = express();
// Configure CORS options
const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (
      config.NODE_ENV === "development" ||
      !origin ||
      config.WHITELIST_ORIGINS.includes(origin)
    ) {
      callback(null, true);
    } else {
      callback(new Error(`${origin} Not allowed by CORS`), false);
      logger.warn(`${origin} Not allowed by CORS`);
    }
  },
};
// Apply cors middleware
app.use(cors(corsOptions));
// Enable JSON body parsing middleware
app.use(express.json());
// Enable URL-encoded request body parsing with extended mode
// `extended: true` allows for rich objects and arrays via querystring library
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

// Enable response compression middleware to reduce response body size and improve app performance
app.use(
  compression({
    threshold: 1024, // only compress responses larger than 1KB
  })
);
// Use helmet to set various HTTP headers for app security
app.use(helmet());
// Apply rate limiting middleware to prevent excessive requests and enchance security
app.use(limiter);

(async () => {
  try {
    await connectDB();

    app.use('/api/v1', v1Routes);
    app.listen(config.PORT, () => {
      logger.info("Server is running on http://localhost:" + config.PORT);
    });
    console.log("Initialization tasks completed.");
  } catch (error) {
    logger.error("Error during initialization:", error);
    process.exit(1); // Exit the process with failure
  }
})();


const handleServerShoutdown = async () => {
  try {
    await disconnectDB();
    logger.warn("Shutting down server...");
    process.exit(0); // Exit the process with success
  } catch (error) {
    logger.error("Error during server shutdown:", error);
  };
};

process.on("SIGINT", handleServerShoutdown);
process.on("SIGTERM", handleServerShoutdown);