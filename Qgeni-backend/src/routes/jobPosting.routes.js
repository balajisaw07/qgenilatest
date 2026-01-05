import express from 'express';
import jobPostingController from '../controllers/jobPosting.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { validateObjectIdParam } from '../middleware/validateObjectId.js';

const router = express.Router();

// Public routes
router.get('/', jobPostingController.getAllJobPostings);
router.get('/search', jobPostingController.searchJobs);
router.get('/featured', jobPostingController.getFeaturedJobs);
router.get('/:id', validateObjectIdParam('id'), jobPostingController.getJobPostingById);

// Protected routes - require authentication
router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN', 'HIRING_PARTNER'),
  jobPostingController.createJobPosting
);

router.put(
  '/:id',
  validateObjectIdParam('id'),
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN', 'HIRING_PARTNER'),
  jobPostingController.updateJobPosting
);

router.delete(
  '/:id',
  validateObjectIdParam('id'),
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN', 'HIRING_PARTNER'),
  jobPostingController.deleteJobPosting
);

router.get(
  '/my/postings',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN', 'HIRING_PARTNER'),
  jobPostingController.getMyJobPostings
);

router.get(
  '/:id/statistics',
  validateObjectIdParam('id'),
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN', 'HIRING_PARTNER'),
  jobPostingController.getJobStatistics
);

export default router;
