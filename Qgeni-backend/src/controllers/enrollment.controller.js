import { enrollmentService } from '../services/enrollment.service.js';

export const enrollmentController = {
  /**
   * @route   POST /enrollments/:courseId
   * @desc    Enroll in a course
   * @access  Private (USER, MENTOR, etc.)
   */
  async enrollCourse(req, res, next) {
    try {
      const { courseId } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const enrollment = await enrollmentService.enrollCourse(
        req.user._id,
        courseId,
        ipAddress
      );

      res.status(201).json({
        success: true,
        message: 'Successfully enrolled in course',
        data: { enrollment },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   GET /enrollments
   * @desc    Get user's enrollments
   * @access  Private
   */
  async getMyEnrollments(req, res, next) {
    try {
      const result = await enrollmentService.getUserEnrollments(
        req.user._id,
        req.query
      );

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
   * @route   GET /enrollments/:courseId
   * @desc    Get specific enrollment
   * @access  Private
   */
  async getEnrollment(req, res, next) {
    try {
      const { courseId } = req.params;
      const enrollment = await enrollmentService.getEnrollment(
        req.user._id,
        courseId
      );

      res.status(200).json({
        success: true,
        data: { enrollment },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   PATCH /enrollments/:courseId/progress
   * @desc    Update course progress
   * @access  Private
   */
  async updateProgress(req, res, next) {
    try {
      const { courseId } = req.params;
      const { progress } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const enrollment = await enrollmentService.updateProgress(
        req.user._id,
        courseId,
        progress,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: 'Progress updated successfully',
        data: { enrollment },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   POST /enrollments/:courseId/review
   * @desc    Add/update course review
   * @access  Private
   */
  async addReview(req, res, next) {
    try {
      const { courseId } = req.params;
      const { rating, review } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const enrollment = await enrollmentService.addReview(
        req.user._id,
        courseId,
        rating,
        review,
        req.user.role,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: 'Review submitted successfully',
        data: { enrollment },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   DELETE /enrollments/:courseId
   * @desc    Unenroll from course
   * @access  Private
   */
  async unenrollCourse(req, res, next) {
    try {
      const { courseId } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      await enrollmentService.unenrollCourse(req.user._id, courseId, ipAddress);

      res.status(200).json({
        success: true,
        message: 'Successfully unenrolled from course',
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   GET /enrollments/course/:courseId
   * @desc    Get course enrollments (for instructors/admins)
   * @access  Private (MENTOR/owner, ADMIN, SUPER_ADMIN)
   */
  async getCourseEnrollments(req, res, next) {
    try {
      const { courseId } = req.params;
      const result = await enrollmentService.getCourseEnrollments(
        courseId,
        req.query,
        req.user._id,
        req.user.role
      );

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
   * @route   PATCH /enrollments/:courseId/block/:userId
   * @desc    Block or unblock a student for this course
   * @access  Private (MENTOR/owner, ADMIN, SUPER_ADMIN)
   */
  async setEnrollmentBlock(req, res, next) {
    try {
      const { courseId, userId } = req.params;
      const { blocked, reason } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const enrollment = await enrollmentService.setEnrollmentBlock(
        courseId,
        userId,
        blocked,
        reason,
        req.user._id,
        req.user.role,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: blocked ? 'Student blocked for this course' : 'Student unblocked for this course',
        data: { enrollment },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   POST /enrollments/course/:courseId/review/:userId/reply
   * @desc    Reply to a student's review
   * @access  Private (MENTOR/owner, ADMIN, SUPER_ADMIN)
   */
  async replyToReview(req, res, next) {
    try {
      const { courseId, userId } = req.params;
      const { reply } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const enrollment = await enrollmentService.replyToReview(
        courseId,
        userId,
        reply,
        req.user._id,
        req.user.role,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: 'Reply posted successfully',
        data: { enrollment },
      });
    } catch (error) {
      next(error);
    }
  },
};
