/**
 * Node module imports
 */
import mongoose from "mongoose";
/**
 * Custom module imports
 */
import config from "@/config";
import { logger } from "@/lib/winston";
/**
 * Types
 */
import type { ConnectOptions } from "mongoose";
/**
 * Client Options
 */
const clientOptions: ConnectOptions = {
    dbName: 'blog-db',
    appName: 'Blog API',
    serverApi: {
        version: '1',
        strict: true,
        deprecationErrors: true,
    },
};

export const connectDB = async (): Promise<void> => {
    if (!config.MONGO_URI) {
        throw new Error('MONGO_URI is not defined in environment variables');
    }

    try {
        await mongoose.connect(config.MONGO_URI, clientOptions);
        logger.info('MongoDB connected successfully', {
            uri: config.MONGO_URI, options: clientOptions
        });
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        }

        logger.error('Error connecting to MongoDB:', error);
    }
};


export const disconnectDB = async (): Promise<void> => {
    try {
        await mongoose.disconnect();
        logger.warn('MongoDB disconnected successfully', 
            { uri: config.MONGO_URI, options: clientOptions }
        );
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Error disconnecting from MongoDB: ${error.message}`);
        }

        logger.error('Error disconnecting from MongoDB:', error);
    }
}