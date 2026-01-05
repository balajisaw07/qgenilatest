import { userService } from '../services/user.service.js';
import { authService } from '../services/auth.service.js';

export const adminController = {
  /**
   * @route   POST /admin/users
   * @desc    Create a new user (admin/super admin)
   * @access  Private (SUPER_ADMIN, ADMIN)
   */
  async createUser(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const user = await authService.register(req.body, ipAddress);

      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   DELETE /admin/users/:id
   * @desc    Delete a user
   * @access  Private (SUPER_ADMIN)
   */
  async deleteUser(req, res, next) {
    try {
      const { id } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      await userService.deleteUser(id, req.user._id, req.user.role, ipAddress);

      res.status(200).json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   GET /admin/users
   * @desc    Get all users with filters
   * @access  Private (ADMIN, SUPER_ADMIN)
   */
  async getUsers(req, res, next) {
    try {
      const result = await userService.getUsers(req.query);

      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   PATCH /admin/users/:id/approve
   * @desc    Approve a mentor or hiring partner
   * @access  Private (ADMIN, SUPER_ADMIN)
   */
  async approveUser(req, res, next) {
    try {
      const { id } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const user = await userService.approveUser(id, req.user._id, ipAddress);

      res.status(200).json({
        success: true,
        message: 'User approved successfully',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   PATCH /admin/users/:id/block
   * @desc    Block a user
   * @access  Private (ADMIN, SUPER_ADMIN)
   */
  async blockUser(req, res, next) {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const user = await userService.blockUser(id, reason, req.user._id, ipAddress);

      res.status(200).json({
        success: true,
        message: 'User blocked successfully',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   PATCH /admin/users/:id/unblock
   * @desc    Unblock a user
   * @access  Private (ADMIN, SUPER_ADMIN)
   */
  async unblockUser(req, res, next) {
    try {
      const { id } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const user = await userService.unblockUser(id, req.user._id, ipAddress);

      res.status(200).json({
        success: true,
        message: 'User unblocked successfully',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   GET /admin/users/:id/activity
   * @desc    Get user activity logs
   * @access  Private (ADMIN, SUPER_ADMIN)
   */
  async getUserActivity(req, res, next) {
    try {
      const { id } = req.params;
      const result = await userService.getUserActivity(id, req.query);

      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   GET /admin/metrics
   * @desc    Get admin dashboard metrics
   * @access  Private (ADMIN, SUPER_ADMIN)
   */
  async getMetrics(req, res, next) {
    try {
      const metrics = await userService.getMetrics();

      res.status(200).json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      next(error);
    }
  },
};
