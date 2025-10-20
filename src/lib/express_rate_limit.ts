/**
 * Node module imports
 */
import e from 'express';
import { rateLimit } from 'express-rate-limit';

// Configure rate limiting middleware
const limiter = rateLimit({
    windowMs: 60 * 1000, // 1 minutes window
    limit: 60, // limit each IP to 60 requests per windowMs
    standardHeaders: 'draft-8', // Use the latest standard
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    message: {
        error: 'Too many requests, please try again later.'
    }
});

export default limiter;