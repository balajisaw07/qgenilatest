import express from 'express';
import { adminController } from '../controllers/admin.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { validate, schemas } from '../middleware/validate.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(authorize('SUPER_ADMIN', 'ADMIN'));

// User management
router.post('/users', validate(schemas.register), adminController.createUser);
router.get('/users', adminController.getUsers);
router.delete('/users/:id', authorize('SUPER_ADMIN'), adminController.deleteUser);
router.patch('/users/:id/approve', adminController.approveUser);
router.patch('/users/:id/block', adminController.blockUser);
router.patch('/users/:id/unblock', adminController.unblockUser);
router.get('/users/:id/activity', adminController.getUserActivity);

// Metrics
router.get('/metrics', adminController.getMetrics);

export default router;
