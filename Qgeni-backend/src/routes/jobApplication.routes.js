import express from 'express';
import jobApplicationController from '../controllers/jobApplication.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { validateObjectIdParam } from '../middleware/validateObjectId.js';

const router = express.Router();

// Protected routes - all require authentication

// Submit application
router.post(
  '/jobs/:jobId/apply',
  validateObjectIdParam('jobId'),
  authenticate,
  jobApplicationController.submitApplication
);

// Get user's applications
router.get(
  '/my/applications',
  authenticate,
  jobApplicationController.getMyApplications
);

// Get application by ID
router.get(
  '/:id',
  validateObjectIdParam('id'),
  authenticate,
  jobApplicationController.getApplicationById
);

// Withdraw application
router.post(
  '/:id/withdraw',
  validateObjectIdParam('id'),
  authenticate,
  jobApplicationController.withdrawApplication
);

// Get applications for a job (hiring partner/admin only)
router.get(
  '/jobs/:jobId/applications',
  validateObjectIdParam('jobId'),
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN', 'HIRING_PARTNER'),
  jobApplicationController.getApplicationsForJob
);

// Update application status (hiring partner/admin only)
router.put(
  '/:id/status',
  validateObjectIdParam('id'),
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN', 'HIRING_PARTNER'),
  jobApplicationController.updateApplicationStatus
);

// Bulk update application statuses (hiring partner/admin only)
router.post(
  '/jobs/:jobId/bulk-update',
  validateObjectIdParam('jobId'),
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN', 'HIRING_PARTNER'),
  jobApplicationController.bulkUpdateStatus
);

// Add note to application (hiring partner/admin only)
router.post(
  '/:id/notes',
  validateObjectIdParam('id'),
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN', 'HIRING_PARTNER'),
  jobApplicationController.addNote
);

// Schedule interview (hiring partner/admin only)
router.post(
  '/:id/interview',
  validateObjectIdParam('id'),
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN', 'HIRING_PARTNER'),
  jobApplicationController.scheduleInterview
);

export default router;
