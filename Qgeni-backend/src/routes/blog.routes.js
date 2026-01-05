import express from 'express';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { blogController } from '../controllers/blog.controller.js';
import { validateObjectIdParam } from '../middleware/validateObjectId.js';

const router = express.Router();

// Public routes (with optional auth for like status)
router.get('/', optionalAuth, blogController.listPosts);

// Authenticated routes - MUST come before /:id routes
router.get('/my/posts', authenticate, blogController.listMyPosts);
router.get('/my/reposts', authenticate, blogController.listMyReposts);
router.post('/', authenticate, blogController.createPost);

// Dynamic ID routes - MUST come after specific routes like /my/*
router.get('/:id', validateObjectIdParam('id'), optionalAuth, blogController.getPost);
router.get('/:id/comments', validateObjectIdParam('id'), blogController.listComments);
router.patch('/:id', validateObjectIdParam('id'), authenticate, blogController.updatePost);
router.delete('/:id', validateObjectIdParam('id'), authenticate, blogController.deletePost);

// Like/Unlike
router.post('/:id/like', validateObjectIdParam('id'), authenticate, blogController.likePost);
router.delete('/:id/like', validateObjectIdParam('id'), authenticate, blogController.unlikePost);
router.get('/:id/likes', validateObjectIdParam('id'), blogController.listLikes);

// Comments
router.post('/:id/comments', validateObjectIdParam('id'), authenticate, blogController.addComment);
router.delete('/:id/comments/:commentId', validateObjectIdParam('id'), validateObjectIdParam('commentId'), authenticate, blogController.deleteComment);

// Repost/Unrepost
router.post('/:id/repost', validateObjectIdParam('id'), authenticate, blogController.repostPost);
router.delete('/:id/repost', validateObjectIdParam('id'), authenticate, blogController.unrepostPost);
router.get('/:id/reposts', validateObjectIdParam('id'), blogController.listReposts);
// Not interested toggle
router.post('/:id/not-interested', validateObjectIdParam('id'), authenticate, blogController.markNotInterested);

export default router;
