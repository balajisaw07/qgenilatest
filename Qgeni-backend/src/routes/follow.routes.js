import express from 'express';
import {
  followUser,
  unfollowUser,
  checkFollowStatus,
  getFollowStats,
  getFollowers,
  getFollowing,
  toggleNotifications,
} from '../controllers/follow.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Public routes (no auth required for viewing stats)
router.get('/:userId/stats', getFollowStats);

// All other routes require authentication
router.use(protect);

// Core Follow Actions
router.post('/:userId', followUser);
router.delete('/:userId', unfollowUser);

// Follow Status & Information
router.get('/status/:userId', checkFollowStatus);

// Followers & Following Lists
router.get('/:userId/followers', getFollowers);
router.get('/:userId/following', getFollowing);

// Additional Features
router.patch('/notifications/:userId', toggleNotifications);

export default router;