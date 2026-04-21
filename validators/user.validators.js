import { body, param, query } from 'express-validator';
// Validation rules
export const createUserValidation = [
    body('username')
        .isLength({ min: 3, max: 50 })
        .withMessage('Username must be between 3 and 50 characters')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Username can only contain letters, numbers, and underscores'),
    body('email')
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    body('phone')
        .isLength({ min: 10, max: 20 })
        .withMessage('Phone number must be between 10 and 20 characters'),
    body('full_name')
        .isLength({ min: 2, max: 100 })
        .withMessage('Full name must be between 2 and 100 characters')
        .trim(),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    body('role')
        .optional()
        .isIn(['CUSTOMER', 'ADMIN', 'DRIVER'])
        .withMessage('Role must be one of: CUSTOMER, ADMIN, DRIVER'),
    body('country')
        .optional()
        .isLength({ max: 50 })
        .withMessage('Country name must not exceed 50 characters'),
    body('countryCode')
        .optional()
        .isLength({ max: 10 })
        .withMessage('Country code must not exceed 10 characters')
];

export const updateUserValidation = [
    body('username')
        .optional()
        .isLength({ min: 3, max: 50 })
        .withMessage('Username must be between 3 and 50 characters')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Username can only contain letters, numbers, and underscores'),
    body('email')
        .optional()
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    body('phone')
        .optional()
        .isLength({ min: 10, max: 20 })
        .withMessage('Phone number must be between 10 and 20 characters'),
    body('full_name')
        .optional()
        .isLength({ min: 2, max: 100 })
        .withMessage('Full name must be between 2 and 100 characters')
        .trim(),
    body('password')
        .optional()
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    body('role')
        .optional()
        .isIn(['CUSTOMER', 'ADMIN', 'DRIVER'])
        .withMessage('Role must be one of: CUSTOMER, ADMIN, DRIVER'),
    body('country')
        .optional()
        .isLength({ max: 50 })
        .withMessage('Country name must not exceed 50 characters'),
    body('countryCode')
        .optional()
        .isLength({ max: 10 })
        .withMessage('Country code must not exceed 10 characters'),
    body('is_active')
        .optional()
        .isBoolean()
        .withMessage('is_active must be a boolean'),
    body('fcmToken')
        .optional()
        .isString()
        .withMessage('FCM token must be a string'),
    body('notes')
        .optional()
        .isString()
        .withMessage('Notes must be a string')
];

export const updateCurrentUserValidation = [
    body('username')
        .optional()
        .isLength({ min: 3, max: 50 })
        .withMessage('Username must be between 3 and 50 characters')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Username can only contain letters, numbers, and underscores'),
    body('email')
        .optional()
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    body('phone')
        .optional()
        .isLength({ min: 10, max: 20 })
        .withMessage('Phone number must be between 10 and 20 characters'),
    body('full_name')
        .optional()
        .isLength({ min: 2, max: 100 })
        .withMessage('Full name must be between 2 and 100 characters')
        .trim(),
    body('password')
        .optional()
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    body('country')
        .optional()
        .isLength({ max: 50 })
        .withMessage('Country name must not exceed 50 characters'),
    body('countryCode')
        .optional()
        .isLength({ max: 10 })
        .withMessage('Country code must not exceed 10 characters'),
    body('fcmToken')
        .optional()
        .isString()
        .withMessage('FCM token must be a string')
];

export const idValidation = [
    param('id')
        .isString()
        .withMessage('User ID must be a string')
        .notEmpty()
        .withMessage('User ID is required')
];

export const paginationValidation = [
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be a positive integer'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100'),
    query('search')
        .optional()
        .isString()
        .withMessage('Search query must be a string')
        .trim()
];

export const searchValidation = [
    query('q')
        .optional()
        .isString()
        .withMessage('Search query must be a string')
        .trim(),
    query('role')
        .optional()
        .isIn(['CUSTOMER', 'ADMIN', 'DRIVER'])
        .withMessage('Role must be one of: CUSTOMER, ADMIN, DRIVER'),
    query('is_active')
        .optional()
        .isBoolean()
        .withMessage('is_active must be a boolean'),
    query('country')
        .optional()
        .isString()
        .withMessage('Country must be a string'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100')
];