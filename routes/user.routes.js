import express from 'express';
import {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  toggleUserStatus,
  getUserStatistics,
  searchUsers,
  getCurrentUser,
  updateCurrentUser
} from '../controllers/user.controller.js';

import { requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { createUserValidation, updateUserValidation, updateCurrentUserValidation, idValidation, searchValidation } from '../validators/user.validators.js';

const router = express.Router();

// Authenticated user routes
router.get('/me', requireAuth, getCurrentUser);
router.put('/me', requireAuth, validate(updateCurrentUserValidation), updateCurrentUser);

// Admin only routes
router.post('/', requireAuth, requireRole(['ADMIN']), validate(createUserValidation), createUser);
router.get('/', requireAuth, requireRole(['ADMIN']), getAllUsers);
router.get('/search', requireAuth, requireRole(['ADMIN']), validate(searchValidation), searchUsers);
router.get('/statistics', requireAuth, requireRole(['ADMIN']), getUserStatistics);

router.get('/:id', requireAuth, requireRole(['ADMIN']), validate(idValidation), getUserById);
router.put('/:id', requireAuth, requireRole(['ADMIN']), validate([idValidation, updateUserValidation]), updateUser);
router.delete('/:id', requireAuth, requireRole(['ADMIN']), validate(idValidation), deleteUser);

router.patch('/:id/toggle-status', requireAuth, requireRole(['ADMIN']), validate(idValidation), toggleUserStatus);

export default router;
