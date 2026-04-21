import { body, param, query } from "express-validator";

// Validation rules
export const createAddressValidation = [
  body('city')
    .isLength({ min: 2, max: 100 })
    .withMessage('City must be between 2 and 100 characters')
    .trim(),
  body('street')
    .isLength({ min: 5, max: 255 })
    .withMessage('Street address must be between 5 and 255 characters')
    .trim(),
  body('isDefault')
    .optional()
    .isBoolean()
    .withMessage('isDefault must be a boolean')
];

export const updateAddressValidation = [
  body('city')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('City must be between 2 and 100 characters')
    .trim(),
  body('street')
    .optional()
    .isLength({ min: 5, max: 255 })
    .withMessage('Street address must be between 5 and 255 characters')
    .trim(),
  body('isDefault')
    .optional()
    .isBoolean()
    .withMessage('isDefault must be a boolean')
];

export const idValidation = [
  param('id')
    .isString()
    .withMessage('Address ID must be a string')
    .notEmpty()
    .withMessage('Address ID is required')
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
  query('userId')
    .optional()
    .isString()
    .withMessage('User ID must be a string'),
  query('isDefault')
    .optional()
    .isBoolean()
    .withMessage('isDefault must be a boolean'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];