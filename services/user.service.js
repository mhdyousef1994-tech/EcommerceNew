import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import logger from '../utils/logger.js';

const prisma = new PrismaClient();

class UserService {
  // Create User
  async createUser(userData) {
    try {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await prisma.user.create({
        data: {
          ...userData,
          password: hashedPassword,
        },
        select: {
          id: true,
          username: true,
          email: true,
          phone: true,
          full_name: true,
          role: true,
          country: true,
          countryCode: true,
          is_active: true,
          created_at: true,
          updated_at: true,
        }
      });

      logger.info(`User created: ${user.id}`);
      return user;
    } catch (error) {
      logger.error('Error creating user:', error);
      throw error;
    }
  }

  // Get All Users
  async getAllUsers(page = 1, limit = 10, search = '') {
    try {
      const skip = (page - 1) * limit;
      
      const where = search ? {
        OR: [
          { username: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { full_name: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } }
        ]
      } : {};

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          select: {
            id: true,
            username: true,
            email: true,
            phone: true,
            full_name: true,
            role: true,
            country: true,
            countryCode: true,
            is_active: true,
            created_at: true,
            updated_at: true,
            _count: {
              select: {
                orders: true,
                reviews: true,
                addresses: true
              }
            }
          },
          skip,
          take: limit,
          orderBy: { created_at: 'desc' }
        }),
        prisma.user.count({ where })
      ]);

      return {
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error('Error getting users:', error);
      throw error;
    }
  }

  // Get User by ID
  async getUserById(id) {
    try {
      const user = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          username: true,
          email: true,
          phone: true,
          full_name: true,
          role: true,
          country: true,
          countryCode: true,
          is_active: true,
          fcmToken: true,
          notes: true,
          created_at: true,
          updated_at: true,
          addresses: true,
          cart: {
            include: {
              items: {
                include: {
                  variant: {
                    include: {
                      product: true
                    }
                  }
                }
              }
            }
          },
          orders: {
            take: 10,
            orderBy: { created_at: 'desc' },
            include: {
              items: true,
              delivery: true
            }
          },
          reviews: {
            take: 10,
            orderBy: { created_at: 'desc' },
            include: {
              product: {
                select: { name: true }
              }
            }
          },
          favorites: {
            include: {
              product: {
                select: { id: true, name: true, mainImage: true }
              }
            }
          },
          _count: {
            select: {
              orders: true,
              reviews: true,
              addresses: true,
              favorites: true,
              sessions: true,
              loginAttempts: true,
              notifications: true
            }
          }
        }
      });

      if (!user) {
        throw new Error('User not found');
      }

      return user;
    } catch (error) {
      logger.error('Error getting user by ID:', error);
      throw error;
    }
  }

  // Update User
  async updateUser(id, userData) {
    try {
      // If password is being updated, hash it
      if (userData.password) {
        userData.password = await bcrypt.hash(userData.password, 10);
      }

      const user = await prisma.user.update({
        where: { id },
        data: userData,
        select: {
          id: true,
          username: true,
          email: true,
          phone: true,
          full_name: true,
          role: true,
          country: true,
          countryCode: true,
          is_active: true,
          fcmToken: true,
          notes: true,
          updated_at: true
        }
      });

      logger.info(`User updated: ${user.id}`);
      return user;
    } catch (error) {
      logger.error('Error updating user:', error);
      throw error;
    }
  }

  // Delete User
  async deleteUser(id) {
    try {
      // Check if user exists
      const user = await prisma.user.findUnique({
        where: { id },
        select: { id: true, username: true }
      });

      if (!user) {
        throw new Error('User not found');
      }

      await prisma.user.delete({
        where: { id }
      });

      logger.info(`User deleted: ${id}`);
      return { message: 'User deleted successfully', userId: id };
    } catch (error) {
      logger.error('Error deleting user:', error);
      throw error;
    }
  }

  // Toggle User Status
  async toggleUserStatus(id) {
    try {
      const user = await prisma.user.findUnique({
        where: { id },
        select: { id: true, is_active: true }
      });

      if (!user) {
        throw new Error('User not found');
      }

      const updatedUser = await prisma.user.update({
        where: { id },
        data: { is_active: !user.is_active },
        select: {
          id: true,
          username: true,
          email: true,
          is_active: true,
          updated_at: true
        }
      });

      logger.info(`User status toggled: ${id}, new status: ${updatedUser.is_active}`);
      return updatedUser;
    } catch (error) {
      logger.error('Error toggling user status:', error);
      throw error;
    }
  }

  // Get User Statistics
  async getUserStatistics() {
    try {
      const [
        totalUsers,
        activeUsers,
        inactiveUsers,
        usersByRole,
        recentUsers,
        usersByCountry
      ] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { is_active: true } }),
        prisma.user.count({ where: { is_active: false } }),
        prisma.user.groupBy({
          by: ['role'],
          _count: { role: true }
        }),
        prisma.user.findMany({
          take: 5,
          orderBy: { created_at: 'desc' },
          select: {
            id: true,
            username: true,
            email: true,
            created_at: true
          }
        }),
        prisma.user.groupBy({
          by: ['country'],
          where: { country: { not: null } },
          _count: { country: true },
          orderBy: { _count: { country: 'desc' } },
          take: 10
        })
      ]);

      return {
        totalUsers,
        activeUsers,
        inactiveUsers,
        usersByRole,
        recentUsers,
        usersByCountry
      };
    } catch (error) {
      logger.error('Error getting user statistics:', error);
      throw error;
    }
  }

  // Search Users
  async searchUsers(query, filters = {}) {
    try {
      const where = {
        AND: [
          query ? {
            OR: [
              { username: { contains: query, mode: 'insensitive' } },
              { email: { contains: query, mode: 'insensitive' } },
              { full_name: { contains: query, mode: 'insensitive' } },
              { phone: { contains: query, mode: 'insensitive' } }
            ]
          } : {},
          filters.role ? { role: filters.role } : {},
          filters.is_active !== undefined ? { is_active: filters.is_active } : {},
          filters.country ? { country: filters.country } : {}
        ]
      };

      const users = await prisma.user.findMany({
        where,
        select: {
          id: true,
          username: true,
          email: true,
          phone: true,
          full_name: true,
          role: true,
          country: true,
          is_active: true,
          created_at: true,
          _count: {
            select: {
              orders: true,
              reviews: true
            }
          }
        },
        orderBy: { created_at: 'desc' },
        take: filters.limit || 50
      });

      return users;
    } catch (error) {
      logger.error('Error searching users:', error);
      throw error;
    }
  }
}

export default new UserService();
