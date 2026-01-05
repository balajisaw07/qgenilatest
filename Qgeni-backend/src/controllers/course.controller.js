import { courseService } from '../services/course.service.js';

export const courseController = {
  /**
   * @route   POST /courses
   * @desc    Create a new course
   * @access  Private (ADMIN, SUPER_ADMIN)
   */
  async createCourse(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const course = await courseService.createCourse(
        req.body,
        req.user._id,
        req.user.role,
        ipAddress
      );

      res.status(201).json({
        success: true,
        message: 'Course created successfully',
        data: { course },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   GET /courses
   * @desc    Get all courses with filters
   * @access  Public
   */
  async getCourses(req, res, next) {
    try {
      const result = await courseService.getCourses(
        req.query,
        req.user?._id,
        req.user?.role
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
   * @route   GET /courses/:id
   * @desc    Get course by ID
   * @access  Public
   */
  async getCourseById(req, res, next) {
    try {
      const { id } = req.params;
      const course = await courseService.getCourseById(
        id,
        req.user?._id,
        req.user?.role
      );

      res.status(200).json({
        success: true,
        data: { course },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   PATCH /courses/:id
   * @route   PUT /courses/:id
   * @desc    Update course
   * @access  Private (ADMIN, SUPER_ADMIN)
   */
  async updateCourse(req, res, next) {
    try {
      const { id } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const course = await courseService.updateCourse(
        id,
        req.body,
        req.user._id,
        req.user.role,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: 'Course updated successfully',
        data: { course },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   DELETE /courses/:id
   * @desc    Delete course
   * @access  Private (ADMIN, SUPER_ADMIN)
   */
  async deleteCourse(req, res, next) {
    try {
      const { id } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const result = await courseService.deleteCourse(
        id,
        req.user._id,
        req.user.role,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   PATCH /courses/:id/approve
   * @desc    Approve or reject a course
   * @access  Private (ADMIN, SUPER_ADMIN)
   */
  async approveCourse(req, res, next) {
    try {
      const { id } = req.params;
      const { isApproved } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;

      const course = await courseService.approveCourse(
        id,
        isApproved,
        req.user._id,
        req.user.role,
        ipAddress
      );

      res.status(200).json({
        success: true,
        message: isApproved ? 'Course approved successfully' : 'Course rejected',
        data: { course },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * @route   GET /courses/practice-test/:testName
   * @desc    Get course by practice test name
   * @access  Public
   */
  async getCourseByTestName(req, res, next) {
    try {
      const { testName } = req.params;
      const course = await courseService.getCourseByTestName(testName);

      res.status(200).json({
        success: true,
        data: { course },
      });
    } catch (error) {
      next(error);
    }
  },
};
