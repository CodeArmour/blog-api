/**
 * Node module imports
 */
import winston from "winston";
/**
 * custom module imports
 */
import config from "@/config";

const { combine, timestamp, json, align, printf, colorize, errors } =
  winston.format;

// Define the transports array to  hold different logging transports
const transports: winston.transport[] = [];

// If the application is not in production, log to the console with colorized output
if (config.NODE_ENV !== "production") {
  transports.push(
    new winston.transports.Console({
      format: combine(
        colorize({ all: true }),
        timestamp({ format: "YYYY-MM-DD HH:mm:ss A" }),
        align(),
        printf(({ timestamp, level, message, ...meta }) => {
          const metaStr = Object.keys(meta).length ? `\n${JSON.stringify(meta)}` : "";
          return `${timestamp} [${level}]: ${message} ${metaStr}`;
        })
      ),
    })
  );
}

// Create the logger instance using winston.createLogger
const logger = winston.createLogger({
    level: config.LOG_LEVEL || 'info',
    format: combine(
        timestamp(),
        errors({ stack: true }),
        json()
    ),
    transports,
    silent: config.NODE_ENV === 'test', // Disable logging in test environment
});

export { logger };