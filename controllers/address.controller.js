import addressService from '../services/address.service.js';
import { SUCCESS_CREATE_STATUS_CODE, SUCCESS_STATUS_CODE, BAD_REQUEST_STATUS_CODE, NOT_FOUND_STATUS_CODE, UNAUTHORIZED_STATUS_CODE } from '../validators/statusCode.js';
import logger from '../utils/logger.js';

/**
 * Create a new address
 */
export const createAddress = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { city, street, isDefault = false } = req.body;

    if (!userId) {
      return res.status(UNAUTHORIZED_STATUS_CODE).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!city || !street) {
      return res.status(BAD_REQUEST_STATUS_CODE).json({
        success: false,
        message: 'City and street are required',
        required: ['city', 'street']
      });
    }

    const address = await addressService.createAddress(userId, {
      city,
      street,
      isDefault
    });

    res.status(SUCCESS_CREATE_STATUS_CODE).json({
      success: true,
      message: 'Address created successfully',
      data: address
    });
  } catch (error) {
    logger.error('Error in createAddress controller:', error);
    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to create address',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get all addresses for the authenticated user
 */
export const getUserAddresses = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { page = 1, limit = 10 } = req.query;

    if (!userId) {
      return res.status(UNAUTHORIZED_STATUS_CODE).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const result = await addressService.getUserAddresses(
      userId,
      parseInt(page),
      parseInt(limit)
    );

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'Addresses retrieved successfully',
      data: result.addresses,
      pagination: result.pagination
    });
  } catch (error) {
    logger.error('Error in getUserAddresses controller:', error);
    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to retrieve addresses',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get address by ID
 */
export const getAddressById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const isAdmin = req.user?.role === 'ADMIN';

    if (!id) {
      return res.status(BAD_REQUEST_STATUS_CODE).json({
        success: false,
        message: 'Address ID is required'
      });
    }

    const address = await addressService.getAddressById(id, isAdmin ? null : userId);

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'Address retrieved successfully',
      data: address
    });
  } catch (error) {
    logger.error('Error in getAddressById controller:', error);
    
    if (error.message === 'Address not found') {
      return res.status(NOT_FOUND_STATUS_CODE).json({
        success: false,
        message: 'Address not found'
      });
    }

    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to retrieve address',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Update address
 */
export const updateAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const isAdmin = req.user?.role === 'ADMIN';
    const updateData = req.body;

    if (!id) {
      return res.status(BAD_REQUEST_STATUS_CODE).json({
        success: false,
        message: 'Address ID is required'
      });
    }

    if (!userId && !isAdmin) {
      return res.status(UNAUTHORIZED_STATUS_CODE).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Filter allowed fields
    const allowedFields = ['city', 'street', 'isDefault'];
    const filteredData = {};
    
    Object.keys(updateData).forEach(key => {
      if (allowedFields.includes(key)) {
        filteredData[key] = updateData[key];
      }
    });

    if (Object.keys(filteredData).length === 0) {
      return res.status(BAD_REQUEST_STATUS_CODE).json({
        success: false,
        message: 'No valid fields to update',
        allowedFields
      });
    }

    const address = await addressService.updateAddress(
      id, 
      isAdmin ? null : userId, 
      filteredData
    );

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'Address updated successfully',
      data: address
    });
  } catch (error) {
    logger.error('Error in updateAddress controller:', error);
    
    if (error.message === 'Address not found') {
      return res.status(NOT_FOUND_STATUS_CODE).json({
        success: false,
        message: 'Address not found'
      });
    }

    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to update address',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Delete address
 */
export const deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const isAdmin = req.user?.role === 'ADMIN';

    if (!id) {
      return res.status(BAD_REQUEST_STATUS_CODE).json({
        success: false,
        message: 'Address ID is required'
      });
    }

    if (!userId && !isAdmin) {
      return res.status(UNAUTHORIZED_STATUS_CODE).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const result = await addressService.deleteAddress(
      id, 
      isAdmin ? null : userId
    );

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'Address deleted successfully',
      data: result
    });
  } catch (error) {
    logger.error('Error in deleteAddress controller:', error);
    
    if (error.message === 'Address not found') {
      return res.status(NOT_FOUND_STATUS_CODE).json({
        success: false,
        message: 'Address not found'
      });
    }

    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to delete address',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Set address as default
 */
export const setDefaultAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!id) {
      return res.status(BAD_REQUEST_STATUS_CODE).json({
        success: false,
        message: 'Address ID is required'
      });
    }

    if (!userId) {
      return res.status(UNAUTHORIZED_STATUS_CODE).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const address = await addressService.setDefaultAddress(id, userId);

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'Address set as default successfully',
      data: address
    });
  } catch (error) {
    logger.error('Error in setDefaultAddress controller:', error);
    
    if (error.message === 'Address not found') {
      return res.status(NOT_FOUND_STATUS_CODE).json({
        success: false,
        message: 'Address not found'
      });
    }

    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to set default address',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get default address for the authenticated user
 */
export const getDefaultAddress = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(UNAUTHORIZED_STATUS_CODE).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const address = await addressService.getDefaultAddress(userId);

    if (!address) {
      return res.status(NOT_FOUND_STATUS_CODE).json({
        success: false,
        message: 'No default address found'
      });
    }

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'Default address retrieved successfully',
      data: address
    });
  } catch (error) {
    logger.error('Error in getDefaultAddress controller:', error);
    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to retrieve default address',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get all addresses (Admin only)
 */
export const getAllAddresses = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    
    const result = await addressService.getAllAddresses(
      parseInt(page),
      parseInt(limit),
      search
    );

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'All addresses retrieved successfully',
      data: result.addresses,
      pagination: result.pagination
    });
  } catch (error) {
    logger.error('Error in getAllAddresses controller:', error);
    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to retrieve addresses',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Search addresses (Admin only)
 */
export const searchAddresses = async (req, res) => {
  try {
    const { q: query, userId, isDefault, limit = 50 } = req.query;

    const filters = {};
    if (userId) filters.userId = userId;
    if (isDefault !== undefined) filters.isDefault = isDefault === 'true';
    if (limit) filters.limit = parseInt(limit);

    const addresses = await addressService.searchAddresses(query, filters);

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'Addresses searched successfully',
      data: addresses,
      count: addresses.length
    });
  } catch (error) {
    logger.error('Error in searchAddresses controller:', error);
    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to search addresses',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get address statistics (Admin only)
 */
export const getAddressStatistics = async (req, res) => {
  try {
    const statistics = await addressService.getAddressStatistics();

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'Address statistics retrieved successfully',
      data: statistics
    });
  } catch (error) {
    logger.error('Error in getAddressStatistics controller:', error);
    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to retrieve address statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};
