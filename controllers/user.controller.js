import userService from '../services/user.service.js';
import { SUCCESS_CREATE_STATUS_CODE, SUCCESS_STATUS_CODE, BAD_REQUEST_STATUS_CODE, NOT_FOUND_STATUS_CODE, UNAUTHORIZED_STATUS_CODE } from '../validators/statusCode.js';
import logger from '../utils/logger.js';

/**
 * Create a new user
 */
export const createUser = async (req, res) => {
  try {
    const { username, email, phone, full_name, password, role, country, countryCode } = req.body;

    // Basic validation
    if (!username || !email || !phone || !full_name || !password) {
      return res.status(BAD_REQUEST_STATUS_CODE).json({
        success: false,
        message: 'All required fields must be provided',
        required: ['username', 'email', 'phone', 'full_name', 'password']
      });
    }

    const user = await userService.createUser({
      username,
      email,
      phone,
      full_name,
      password,
      role: role || 'CUSTOMER',
      country: country || null,
      countryCode: countryCode || null
    });

    res.status(SUCCESS_CREATE_STATUS_CODE).json({
      success: true,
      message: 'User created successfully',
      data: user
    });
  } catch (error) {
    logger.error('Error in createUser controller:', error);
    
    if (error.code === 'P2002') {
      return res.status(BAD_REQUEST_STATUS_CODE).json({
        success: false,
        message: 'User already exists',
        field: error.meta?.target?.[0]
      });
    }

    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to create user',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get all users with pagination and search
 */
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    
    const result = await userService.getAllUsers(
      parseInt(page),
      parseInt(limit),
      search
    );

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'Users retrieved successfully',
      data: result.users,
      pagination: result.pagination
    });
  } catch (error) {
    logger.error('Error in getAllUsers controller:', error);
    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to retrieve users',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get user by ID
 */
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(BAD_REQUEST_STATUS_CODE).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const user = await userService.getUserById(id);

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'User retrieved successfully',
      data: user
    });
  } catch (error) {
    logger.error('Error in getUserById controller:', error);
    
    if (error.message === 'User not found') {
      return res.status(NOT_FOUND_STATUS_CODE).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to retrieve user',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Update user
 */
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!id) {
      return res.status(BAD_REQUEST_STATUS_CODE).json({
        success: false,
        message: 'User ID is required'
      });
    }

    // Filter sensitive fields
    const allowedFields = ['username', 'email', 'phone', 'full_name', 'password', 'role', 'country', 'countryCode', 'is_active', 'fcmToken', 'notes'];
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

    const user = await userService.updateUser(id, filteredData);

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
  } catch (error) {
    logger.error('Error in updateUser controller:', error);
    
    if (error.message === 'User not found') {
      return res.status(NOT_FOUND_STATUS_CODE).json({
        success: false,
        message: 'User not found'
      });
    }

    if (error.code === 'P2002') {
      return res.status(BAD_REQUEST_STATUS_CODE).json({
        success: false,
        message: 'User already exists',
        field: error.meta?.target?.[0]
      });
    }

    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to update user',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Delete user
 */
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(BAD_REQUEST_STATUS_CODE).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const result = await userService.deleteUser(id);

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'User deleted successfully',
      data: result
    });
  } catch (error) {
    logger.error('Error in deleteUser controller:', error);
    
    if (error.message === 'User not found') {
      return res.status(NOT_FOUND_STATUS_CODE).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to delete user',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Toggle user status (active/inactive)
 */
export const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(BAD_REQUEST_STATUS_CODE).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const user = await userService.toggleUserStatus(id);

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: `User ${user.is_active ? 'activated' : 'deactivated'} successfully`,
      data: user
    });
  } catch (error) {
    logger.error('Error in toggleUserStatus controller:', error);
    
    if (error.message === 'User not found') {
      return res.status(NOT_FOUND_STATUS_CODE).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to toggle user status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get user statistics
 */
export const getUserStatistics = async (req, res) => {
  try {
    const statistics = await userService.getUserStatistics();

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'User statistics retrieved successfully',
      data: statistics
    });
  } catch (error) {
    logger.error('Error in getUserStatistics controller:', error);
    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to retrieve user statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Search users with filters
 */
export const searchUsers = async (req, res) => {
  try {
    const { q: query, role, is_active, country, limit = 50 } = req.query;

    const filters = {};
    if (role) filters.role = role;
    if (is_active !== undefined) filters.is_active = is_active === 'true';
    if (country) filters.country = country;
    if (limit) filters.limit = parseInt(limit);

    const users = await userService.searchUsers(query, filters);

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'Users searched successfully',
      data: users,
      count: users.length
    });
  } catch (error) {
    logger.error('Error in searchUsers controller:', error);
    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to search users',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get current user profile (for authenticated user)
 */
export const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(UNAUTHORIZED_STATUS_CODE).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const user = await userService.getUserById(userId);

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'Current user retrieved successfully',
      data: user
    });
  } catch (error) {
    logger.error('Error in getCurrentUser controller:', error);
    
    if (error.message === 'User not found') {
      return res.status(NOT_FOUND_STATUS_CODE).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to retrieve current user',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Update current user profile (for authenticated user)
 */
export const updateCurrentUser = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(UNAUTHORIZED_STATUS_CODE).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Users can only update their own profile fields (not role or is_active)
    const allowedFields = ['username', 'email', 'phone', 'full_name', 'password', 'country', 'countryCode', 'fcmToken'];
    const updateData = {};
    
    Object.keys(req.body).forEach(key => {
      if (allowedFields.includes(key)) {
        updateData[key] = req.body[key];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return res.status(BAD_REQUEST_STATUS_CODE).json({
        success: false,
        message: 'No valid fields to update',
        allowedFields
      });
    }

    const user = await userService.updateUser(userId, updateData);

    res.status(SUCCESS_STATUS_CODE).json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  } catch (error) {
    logger.error('Error in updateCurrentUser controller:', error);
    
    if (error.message === 'User not found') {
      return res.status(NOT_FOUND_STATUS_CODE).json({
        success: false,
        message: 'User not found'
      });
    }

    if (error.code === 'P2002') {
      return res.status(BAD_REQUEST_STATUS_CODE).json({
        success: false,
        message: 'User already exists',
        field: error.meta?.target?.[0]
      });
    }

    res.status(BAD_REQUEST_STATUS_CODE).json({
      success: false,
      message: 'Failed to update profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};
