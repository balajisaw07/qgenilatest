import express from 'express';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { contestController } from '../controllers/contest.controller.js';
import { contestQuestionController } from '../controllers/contestQuestion.controller.js';
import { codeSubmissionController } from '../controllers/codeSubmission.controller.js';
import { validateObjectIdParam } from '../middleware/validateObjectId.js';

const router = express.Router();

// Public browse (with optional auth attached)
router.get('/', optionalAuth, contestController.listContests);
router.get('/mine', authenticate, contestController.listMyContests);
router.get('/:id', validateObjectIdParam('id'), optionalAuth, contestController.getContest);
router.get('/:id/reviews', validateObjectIdParam('id'), contestController.listReviews);
router.get('/:id/participants', validateObjectIdParam('id'), authenticate, contestController.listParticipants);

// Contest questions routes

// Create contest (any authenticated user)
router.post('/', authenticate, contestController.createContest);

// Update/Delete (only creator or admins - enforced in service)
router.patch('/:id', validateObjectIdParam('id'), authenticate, contestController.updateContest);
router.delete('/:id', validateObjectIdParam('id'), authenticate, contestController.deleteContest);

// Participation & submission
router.post('/:id/participate', validateObjectIdParam('id'), authenticate, contestController.participate);
router.post('/:id/submit', validateObjectIdParam('id'), authenticate, contestController.submit);
router.get('/:id/leaderboard', validateObjectIdParam('id'), contestController.leaderboard);
router.get('/:id/playable-questions', validateObjectIdParam('id'), authenticate, contestController.playableQuestions);

// Reviews
router.post('/:id/reviews', validateObjectIdParam('id'), authenticate, contestController.addReview);
router.post('/:id/reviews/:reviewId/reply', validateObjectIdParam('id'), validateObjectIdParam('reviewId'), authenticate, contestController.replyReview);

// Questions management (creator/admin)
router.get('/:id/questions', validateObjectIdParam('id'), authenticate, contestQuestionController.list);
router.post('/:id/questions', validateObjectIdParam('id'), authenticate, contestQuestionController.create);
router.patch('/:id/questions/:questionId', validateObjectIdParam('id'), validateObjectIdParam('questionId'), authenticate, contestQuestionController.update);
router.delete('/:id/questions/:questionId', validateObjectIdParam('id'), validateObjectIdParam('questionId'), authenticate, contestQuestionController.remove);
router.post('/:id/questions/reorder', validateObjectIdParam('id'), authenticate, contestQuestionController.reorder);

// Code submission routes (for coding questions)
router.post('/:id/questions/:qid/run', validateObjectIdParam('id'), validateObjectIdParam('qid'), authenticate, codeSubmissionController.runCode);
router.post('/:id/questions/:qid/submit', validateObjectIdParam('id'), validateObjectIdParam('qid'), authenticate, codeSubmissionController.submitCode);
router.get('/:id/questions/:qid/submissions', validateObjectIdParam('id'), validateObjectIdParam('qid'), authenticate, codeSubmissionController.getSubmissions);
router.get('/:id/questions/:qid/leaderboard', validateObjectIdParam('id'), validateObjectIdParam('qid'), codeSubmissionController.getQuestionLeaderboard);

// Get participant's current score
router.get('/:id/my-score', validateObjectIdParam('id'), authenticate, contestController.getMyScore);

// Get current user's participation status
router.get('/:id/my-participation', validateObjectIdParam('id'), authenticate, contestController.getMyParticipation);

// Submission details route (separate to avoid param conflicts)
router.get('/submissions/:id', validateObjectIdParam('id'), authenticate, codeSubmissionController.getSubmissionDetails);

export default router;
