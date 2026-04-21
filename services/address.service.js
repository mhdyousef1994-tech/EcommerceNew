import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger.js';

const prisma = new PrismaClient();

class AddressService {
  // Create Address
  async createAddress(userId, addressData) {
    try {
      // If this is set as default, unset all other default addresses for this user
      if (addressData.isDefault) {
        await prisma.address.updateMany({
          where: { userId },
          data: { isDefault: false }
        });
      }

      const address = await prisma.address.create({
        data: {
          ...addressData,
          userId
        }
      });

      logger.info(`Address created for user ${userId}: ${address.id}`);
      return address;
    } catch (error) {
      logger.error('Error creating address:', error);
      throw error;
    }
  }

  // Get All Addresses for a User
  async getUserAddresses(userId, page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;
      
      const [addresses, total] = await Promise.all([
        prisma.address.findMany({
          where: { userId },
          skip,
          take: limit,
          orderBy: [
            { isDefault: 'desc' },
            { id: 'desc' }
          ]
        }),
        prisma.address.count({ where: { userId } })
      ]);

      return {
        addresses,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error('Error getting user addresses:', error);
      throw error;
    }
  }

  // Get Address by ID
  async getAddressById(id, userId = null) {
    try {
      const where = userId ? { id, userId } : { id };
      
      const address = await prisma.address.findUnique({
        where,
        include: {
          user: userId ? false : {
            select: {
              id: true,
              username: true,
              email: true
            }
          }
        }
      });

      if (!address) {
        throw new Error('Address not found');
      }

      return address;
    } catch (error) {
      logger.error('Error getting address by ID:', error);
      throw error;
    }
  }

  // Update Address
  async updateAddress(id, userId, updateData) {
    try {
      // If setting as default, unset all other default addresses for this user
      if (updateData.isDefault) {
        await prisma.address.updateMany({
          where: { 
            userId,
            id: { not: id }
          },
          data: { isDefault: false }
        });
      }

      const where = userId ? { id, userId } : { id };
      
      const address = await prisma.address.update({
        where,
        data: updateData
      });

      logger.info(`Address updated: ${id}`);
      return address;
    } catch (error) {
      logger.error('Error updating address:', error);
      throw error;
    }
  }

  // Delete Address
  async deleteAddress(id, userId = null) {
    try {
      const where = userId ? { id, userId } : { id };
      
      // Check if address exists
      const address = await prisma.address.findUnique({
        where,
        select: { id: true, isDefault: true }
      });

      if (!address) {
        throw new Error('Address not found');
      }

      await prisma.address.delete({
        where
      });

      logger.info(`Address deleted: ${id}`);
      return { message: 'Address deleted successfully', addressId: id };
    } catch (error) {
      logger.error('Error deleting address:', error);
      throw error;
    }
  }

  // Set Default Address
  async setDefaultAddress(id, userId) {
    try {
      // First, unset all default addresses for this user
      await prisma.address.updateMany({
        where: { 
          userId,
          id: { not: id }
        },
        data: { isDefault: false }
      });

      // Then set the selected address as default
      const address = await prisma.address.update({
        where: { id, userId },
        data: { isDefault: true }
      });

      logger.info(`Default address set for user ${userId}: ${id}`);
      return address;
    } catch (error) {
      logger.error('Error setting default address:', error);
      throw error;
    }
  }

  // Get Default Address
  async getDefaultAddress(userId) {
    try {
      const address = await prisma.address.findFirst({
        where: { 
          userId,
          isDefault: true 
        }
      });

      return address;
    } catch (error) {
      logger.error('Error getting default address:', error);
      throw error;
    }
  }

  // Get All Addresses (Admin)
  async getAllAddresses(page = 1, limit = 10, search = '') {
    try {
      const skip = (page - 1) * limit;
      
      const where = search ? {
        OR: [
          { city: { contains: search, mode: 'insensitive' } },
          { street: { contains: search, mode: 'insensitive' } },
          { user: { 
              username: { contains: search, mode: 'insensitive' }
            }
          }
        ]
      } : {};

      const [addresses, total] = await Promise.all([
        prisma.address.findMany({
          where,
          skip,
          take: limit,
          orderBy: { id: 'desc' },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                email: true,
                phone: true
              }
            }
          }
        }),
        prisma.address.count({ where })
      ]);

      return {
        addresses,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error('Error getting all addresses:', error);
      throw error;
    }
  }

  // Search Addresses
  async searchAddresses(query, filters = {}) {
    try {
      const where = {
        AND: [
          query ? {
            OR: [
              { city: { contains: query, mode: 'insensitive' } },
              { street: { contains: query, mode: 'insensitive' } }
            ]
          } : {},
          filters.userId ? { userId: filters.userId } : {},
          filters.isDefault !== undefined ? { isDefault: filters.isDefault } : {}
        ]
      };

      const addresses = await prisma.address.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true
            }
          }
        },
        orderBy: { id: 'desc' },
        take: filters.limit || 50
      });

      return addresses;
    } catch (error) {
      logger.error('Error searching addresses:', error);
      throw error;
    }
  }

  // Get Address Statistics
  async getAddressStatistics() {
    try {
      const [
        totalAddresses,
        defaultAddresses,
        addressesByCity,
        recentAddresses
      ] = await Promise.all([
        prisma.address.count(),
        prisma.address.count({ where: { isDefault: true } }),
        prisma.address.groupBy({
          by: ['city'],
          where: { city: { not: null } },
          _count: { city: true },
          orderBy: { _count: { city: 'desc' } },
          take: 10
        }),
        prisma.address.findMany({
          take: 5,
          orderBy: { id: 'desc' },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                email: true
              }
            }
          }
        })
      ]);

      return {
        totalAddresses,
        defaultAddresses,
        addressesByCity,
        recentAddresses
      };
    } catch (error) {
      logger.error('Error getting address statistics:', error);
      throw error;
    }
  }
}

export default new AddressService();
