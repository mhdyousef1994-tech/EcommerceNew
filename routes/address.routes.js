import express from 'express';
import {
  createAddress,
  getUserAddresses,
  getAddressById,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  getDefaultAddress,
  getAllAddresses,
  searchAddresses,
  getAddressStatistics
} from '../controllers/address.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { 
  createAddressValidation, 
  updateAddressValidation, 
  idValidation, 
  paginationValidation, 
  searchValidation 
} from '../validators/address.validators.js';

const router = express.Router();

// Authenticated user routes
router.post('/', requireAuth, validate(createAddressValidation), createAddress);

router.get('/', requireAuth, validate(paginationValidation), getUserAddresses);

router.get('/default', requireAuth, getDefaultAddress);

router.get('/:id', requireAuth, validate(idValidation), getAddressById);

router.put('/:id', requireAuth, validate([idValidation, updateAddressValidation]), updateAddress);

router.delete('/:id', requireAuth, validate(idValidation), deleteAddress);

router.patch('/:id/set-default', requireAuth, validate(idValidation), setDefaultAddress);

// Admin only routes
router.get('/admin/all', requireAuth, requireRole(['ADMIN']), validate(paginationValidation), getAllAddresses);

router.get('/admin/search', requireAuth, requireRole(['ADMIN']), validate(searchValidation), searchAddresses);

router.get('/admin/statistics', requireAuth, requireRole(['ADMIN']), getAddressStatistics);

// Admin can also access any address by ID
router.get('/admin/:id', requireAuth, requireRole(['ADMIN']), validate(idValidation), getAddressById);

router.put('/admin/:id', requireAuth, requireRole(['ADMIN']), validate([idValidation, updateAddressValidation]), updateAddress);

router.delete('/admin/:id', requireAuth, requireRole(['ADMIN']), validate(idValidation), deleteAddress);

export default router;
