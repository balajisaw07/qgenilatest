import express from 'express';
import userProfileController from '../controllers/userProfile.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();



// All routes require authentication
router.use(authenticate);

// Profile management routes
router.get('/profile', userProfileController.getUserProfile);
router.put('/profile', userProfileController.updateUserProfile);
router.post('/profile/image', userProfileController.uploadProfileImage);
router.post('/profile/change-password', userProfileController.changePassword);

// User activity routes
router.get('/profile/courses', userProfileController.getUserCourses);
router.get('/profile/job-applications', userProfileController.getUserJobApplications);
router.get('/profile/activity-summary', userProfileController.getUserActivitySummary);

// Privacy settings routes
router.get('/privacy-settings', userProfileController.getPrivacySettings);
router.put('/privacy-settings', userProfileController.updatePrivacySettings);

export default router;