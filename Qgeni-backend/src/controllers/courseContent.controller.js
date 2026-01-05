import { courseContentService } from '../services/courseContent.service.js';

export const courseContentController = {
  /**
   * @route   POST /modules/:moduleId/content
   * @desc    Add content to a module
   * @access  Private (MENTOR/owner, ADMIN, SUPER_ADMIN)
   */
  async addContent(req, res, next) {
    try {
      const { moduleId } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const content = await courseContentService.addContent(
        moduleId,
        req.body,
        req.user._id,
        req.user.role,
        ipAddress
      );

      res.status(201).json({
        success: true,
        message: 'Content added successfully',
        data: { content },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   GET /courses/:courseId/content
   * @desc    Get all content for a course
   * @access  Public (with restrictions)
   */
  async getCourseContent(req, res, next) {
    try {
      const { courseId } = req.params;

      const contents = await courseContentService.getCourseContent(
        courseId,
        req.user?._id,
        req.user?.role
      );
      console.log(contents)
      res.status(200).json({
        success: true,
        data: contents,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   GET /content/:id
   * @desc    Get specific content by ID
   * @access  Public (with restrictions)
   */
  async getContentById(req, res, next) {
    try {
      const { id } = req.params;

      const content = await courseContentService.getContentById(
        id,
        req.user?._id,
        req.user?.role
      );

      res.status(200).json({
        success: true,
        data: { content },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   PATCH /content/:id
   * @desc    Update content
   * @access  Private (MENTOR/owner, ADMIN, SUPER_ADMIN)
   */
  async updateContent(req, res, next) {
    try {
      const { id } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const content = await courseContentService.updateContent(
        id,
        req.body,
        req.user._id,
        req.user.role,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: 'Content updated successfully',
        data: { content },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   DELETE /content/:id
   * @desc    Delete content
   * @access  Private (MENTOR/owner, ADMIN, SUPER_ADMIN)
   */
  async deleteContent(req, res, next) {
    try {
      const { id } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      await courseContentService.deleteContent(
        id,
        req.user._id,
        req.user.role,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: 'Content deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   POST /courses/:courseId/content/reorder
   * @desc    Reorder course content
   * @access  Private (MENTOR/owner, ADMIN, SUPER_ADMIN)
   */
  async reorderContent(req, res, next) {
    try {
      const { courseId } = req.params;
      const { orderUpdates } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;

      await courseContentService.reorderContent(
        courseId,
        orderUpdates,
        req.user._id,
        req.user.role,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: 'Content reordered successfully',
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   POST /content/:id/complete
   * @desc    Mark content as completed
   * @access  Private
   */
  async markContentCompleted(req, res, next) {
    try {
      const { id } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const progress = await courseContentService.markContentCompleted(
        id,
        req.user._id,
        req.body,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: 'Content marked as completed',
        data: { progress },
      });
    } catch (error) {
      next(error);
    }
  },
};
