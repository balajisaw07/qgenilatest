import express from 'express';
import { enrollmentController } from '../controllers/enrollment.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { validate, schemas } from '../middleware/validate.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// User enrollment routes
router.post('/:courseId', enrollmentController.enrollCourse);
router.get('/', enrollmentController.getMyEnrollments);
router.get('/:courseId', enrollmentController.getEnrollment);
router.patch('/:courseId/progress', validate(schemas.updateProgress), enrollmentController.updateProgress);
router.post('/:courseId/review', validate(schemas.addReview), enrollmentController.addReview);
router.delete('/:courseId', enrollmentController.unenrollCourse);

// Course enrollments (for instructors/admins)
router.get('/course/:courseId', enrollmentController.getCourseEnrollments);

// Block / Unblock a student for this course
router.patch(
	'/:courseId/block/:userId',
	authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'),
	validate(schemas.blockEnrollment),
	enrollmentController.setEnrollmentBlock
);

// Reply to a student's review
router.post(
	'/course/:courseId/review/:userId/reply',
	authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'),
	validate(schemas.replyReview),
	enrollmentController.replyToReview
);

export default router;
