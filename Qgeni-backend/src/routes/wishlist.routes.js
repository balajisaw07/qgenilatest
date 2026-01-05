import express from 'express';
import { authenticate } from '../middleware/auth.js';
import wishlistController from '../controllers/wishlist.controller.js';
import { validateObjectIdParam } from '../middleware/validateObjectId.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get user's wishlist
router.get('/', wishlistController.getWishlist);

// Course wishlist operations
router.post('/courses/:courseId', 
  validateObjectIdParam('courseId'), 
  wishlistController.addCourseToWishlist
);

router.delete('/courses/:courseId', 
  validateObjectIdParam('courseId'), 
  wishlistController.removeCourseFromWishlist
);

// Contest wishlist operations
router.post('/contests/:contestId', 
  validateObjectIdParam('contestId'), 
  wishlistController.addContestToWishlist
);

router.delete('/contests/:contestId', 
  validateObjectIdParam('contestId'), 
  wishlistController.removeContestFromWishlist
);

// Blog wishlist operations
router.post('/blogs/:blogId', 
  validateObjectIdParam('blogId'), 
  wishlistController.addBlogToWishlist
);

router.delete('/blogs/:blogId', 
  validateObjectIdParam('blogId'), 
  wishlistController.removeBlogFromWishlist
);

// Check if item is in wishlist
router.get('/check/:type/:itemId', 
  validateObjectIdParam('itemId'), 
  wishlistController.checkWishlistStatus
);

// Clear wishlist
router.delete('/clear', wishlistController.clearWishlist);

export default router;