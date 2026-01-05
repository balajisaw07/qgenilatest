import { moduleService } from '../services/module.service.js';

export const moduleController = {
  /**
   * @route   POST /courses/:courseId/modules
   * @desc    Create a new module
   * @access  Private (MENTOR/owner, ADMIN, SUPER_ADMIN)
   */
  async createModule(req, res, next) {
    try {
      const { courseId } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const module = await moduleService.createModule(
        courseId,
        req.body,
        req.user._id,
        req.user.role,
        ipAddress
      );

      res.status(201).json({
        success: true,
        message: 'Module created successfully',
        data: { module },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   GET /courses/:courseId/modules
   * @desc    Get all modules for a course
   * @access  Public (with restrictions)
   */
  async getCourseModules(req, res, next) {
    try {
      const { courseId } = req.params;

      const modules = await moduleService.getCourseModules(
        courseId,
        req.user?._id,
        req.user?.role
      );

      res.status(200).json({
        success: true,
        data: modules,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   PATCH /modules/:id
   * @desc    Update a module
   * @access  Private (MENTOR/owner, ADMIN, SUPER_ADMIN)
   */
  async updateModule(req, res, next) {
    try {
      const { id } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const module = await moduleService.updateModule(
        id,
        req.body,
        req.user._id,
        req.user.role,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: 'Module updated successfully',
        data: { module },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   DELETE /modules/:id
   * @desc    Delete a module
   * @access  Private (MENTOR/owner, ADMIN, SUPER_ADMIN)
   */
  async deleteModule(req, res, next) {
    try {
      const { id } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      await moduleService.deleteModule(
        id,
        req.user._id,
        req.user.role,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: 'Module deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   POST /courses/:courseId/modules/reorder
   * @desc    Reorder modules
   * @access  Private (MENTOR/owner, ADMIN, SUPER_ADMIN)
   */
  async reorderModules(req, res, next) {
    try {
      const { courseId } = req.params;
      const { orderUpdates } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;

      await moduleService.reorderModules(
        courseId,
        orderUpdates,
        req.user._id,
        req.user.role,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: 'Modules reordered successfully',
      });
    } catch (error) {
      next(error);
    }
  },
};
