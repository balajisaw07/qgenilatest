import express from 'express';
import skillController from '../controllers/skill.controller.js';
import { authenticate, authenticateAllowPending } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';

const router = express.Router();

// Public
router.get('/', skillController.getSkills);
router.get('/:id', skillController.getSkillById);

// Protected: create skill (mentors allowed via authenticateAllowPending if needed)
router.post('/', authenticate, skillController.createSkill);
// Mentor-specific create (allow pending mentors)
router.post('/mentor/create', authenticateAllowPending, authorize('MENTOR'), skillController.createSkill);

// Update/delete skill
router.patch('/:id', authenticateAllowPending, authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'), skillController.updateSkill);
router.put('/:id', authenticateAllowPending, authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'), skillController.updateSkill);
router.delete('/:id', authenticateAllowPending, authorize('SUPER_ADMIN', 'ADMIN', 'MENTOR'), skillController.deleteSkill);

// Questions for a skill
router.get('/:skillId/questions', skillController.getSkillQuestions);
router.post('/:skillId/questions', authenticate, skillController.addSkillQuestion);
router.patch('/:skillId/questions/:questionId', authenticate, skillController.updateQuestion);
router.delete('/:skillId/questions/:questionId', authenticate, skillController.deleteQuestion);

export default router;
