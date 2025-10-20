/**
 * Node modules import
 */
import { Router } from 'express';
import { param, query, body } from 'express-validator';

/**
 * Middlewares import
 */
import authenticate from '@/middlewares/authenticate';
import validationError from '@/middlewares/validationError';
import authorize from '@/middlewares/authorize';

/** 
 * Controllers 
 */
import getCurrentUser from '@/controllers/v1/user/get_current_user';
import updateCurrentUser from '@/controllers/v1/user/update_current_user';
import deleteCurrentUser from '@/controllers/v1/user/delete_current_user';
import getAllUsers from '@/controllers/v1/user/get_all_users';
import getUser from '@/controllers/v1/user/get_user';
import deleteUser from '@/controllers/v1/user/delete_user';

/**
 * Models import
 */
import User from '@/models/user';


const router = Router();

router.get(
    '/current',
    authenticate,
    authorize(['user', 'admin']),
    getCurrentUser
);

router.put(
    '/current',
    authenticate,
    authorize(['user', 'admin']),
    body('username')
        .optional()
        .trim()
        .isLength({ max: 20 })
        .withMessage('Username must be at most 20 characters long')
        .custom(async (value) => {
            const userExists = await User.exists({ username: value });
            if (userExists) {
                throw Error('Username already in use');
            }
        }),
    body('email')
        .optional()
        .isLength({ max: 50 })
        .withMessage('Email must be at most 50 characters long')
        .isEmail()
        .withMessage('Invalid email format')
        .custom(async (value) => {
            const userExists = await User.exists({ email: value });
            if (userExists) {
                throw Error('Email already in use');
            }
        }),
    body('password')
        .optional()
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long'),
    body('first_name')
        .optional()
        .isLength({ max: 20 })
        .withMessage('First name must be at most 20 characters long'),
    body('last_name')
        .optional()
        .isLength({ max: 20 })
        .withMessage('Last name must be at most 20 characters long'),
    body([ 'website', 'facebook', 'x', 'instagram', 'linkedin', 'github', 'youtube'])
        .optional()
        .isURL()
        .withMessage('Invalid URL format')
        .isLength({ max: 100 })
        .withMessage('URL must be at most 100 characters long'),
    validationError,
    updateCurrentUser

)

router.delete(
    '/current',
    authenticate,
    authorize(['user', 'admin']),
    deleteCurrentUser,
);

router.get(
    '/',
    authenticate,
    authorize(['admin']),
    query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be an integer between 1 and 50'),
    query('offset')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Offset must be a positive integer'),
    validationError,
    getAllUsers,
);

router.get(
    '/:userId',
    authenticate,
    authorize(['admin']),
    param('userId').notEmpty().isMongoId().withMessage('Invalid user ID'),
    validationError,
    getUser
);

router.delete(
    '/:userId',
    authenticate,
    authorize(['admin']),
    param('userId').notEmpty().isMongoId().withMessage('Invalid user ID'),
    validationError,
    deleteUser
);
export default router;