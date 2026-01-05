import express from 'express';
import { courseController } from '../controllers/course.controller.js';
import { authenticate, optionalAuth, authenticateAllowPending } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { validate, schemas } from '../middleware/validate.js';

const router = express.Router();

// Public routes (with optional auth for filtering)
router.get('/', optionalAuth, courseController.getCourses);
router.get('/practice-test/:testName', optionalAuth, courseController.getCourseByTestName);
router.get('/:id', optionalAuth, courseController.getCourseById);

// Protected routes (ADMIN, SUPER_ADMIN only)
router.post(
  '/',
  authenticate,
  authorize('SUPER_ADMIN', 'ADMIN'),
  validate(schemas.createCourse),
  courseController.createCourse
);

// Mentor-specific create route: allows mentors (including pending) to submit courses
// which will be saved as not approved and require admin approval to be visible.
router.post(
  '/mentor/create',
  authenticateAllowPending,
  authorize('MENTOR'),
  validate(schemas.createCourse),
  courseController.createCourse
);

router.patch(
  '/:id',
  authenticateAllowPending,
  authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'),
  courseController.updateCourse
);

// Support PUT as an alternative to PATCH for updates
router.put(
  '/:id',
  authenticateAllowPending,
  authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'),
  courseController.updateCourse
);

router.delete(
  '/:id',
  authenticateAllowPending,
  authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'),
  courseController.deleteCourse
);

// Admin-only routes
router.patch(
  '/:id/approve',
  authenticate,
  authorize('SUPER_ADMIN', 'ADMIN'),
  courseController.approveCourse
);

export default router;
