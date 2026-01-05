import express from 'express';
import { userController } from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/heartbeat', authenticate, userController.heartbeat);

router.post('/profile/edit',authenticate,userController.editProfile)

export default router;
