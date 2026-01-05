import express from 'express';
import { courseContentController } from '../controllers/courseContent.controller.js';
import { moduleController } from '../controllers/module.controller.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { validate, schemas } from '../middleware/validate.js';

const router = express.Router();

// Module management
router.post(
  '/courses/:courseId/modules',
  authenticate,
  authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'),
  validate(schemas.createModule),
  moduleController.createModule
);

router.get(
  '/courses/:courseId/modules',
  optionalAuth,
  moduleController.getCourseModules
);

router.patch(
  '/modules/:id',
  authenticate,
  authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'),
  moduleController.updateModule
);

router.delete(
  '/modules/:id',
  authenticate,
  authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'),
  moduleController.deleteModule
);

router.post(
  '/courses/:courseId/modules/reorder',
  authenticate,
  authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'),
  moduleController.reorderModules
);

// Content management (within modules)
router.post(
  '/modules/:moduleId/content',
  authenticate,
  authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'),
  validate(schemas.createContent),
  courseContentController.addContent
);

router.post(
  '/courses/:courseId/content/reorder',
  authenticate,
  authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'),
  courseContentController.reorderContent
);

// Get course content (public with restrictions)
router.get(
  '/courses/:courseId/content',
  optionalAuth,
  courseContentController.getCourseContent
);

// Individual content operations
router.get(
  '/content/:id',
  optionalAuth,
  courseContentController.getContentById
);

router.patch(
  '/content/:id',
  authenticate,
  authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'),
  courseContentController.updateContent
);

router.delete(
  '/content/:id',
  authenticate,
  authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'),
  courseContentController.deleteContent
);

// Mark content as completed (for enrolled students)
router.post(
  '/content/:id/complete',
  authenticate,
  courseContentController.markContentCompleted
);

export default router;
