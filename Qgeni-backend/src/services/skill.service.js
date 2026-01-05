import Skill from '../models/Skill.js';
import SkillQuestion from '../models/SkillQuestion.js';
import AuditLog from '../models/AuditLog.js';

export const skillService = {
  async createSkill(data, userId, ipAddress) {
    const skill = await Skill.create({
      skillName: data.skillName,
      description: data.description || '',
      createdBy: userId,
    });

    await AuditLog.create({ user: userId, action: 'CREATE_SKILL', resource: 'Skill', resourceId: skill._id, ipAddress });

    return skill;
  },

  async getSkills(query = {}) {
    // simple listing for now; pagination can be added later
    return await Skill.find().sort({ createdAt: -1 });
  },

  async getSkillById(skillId) {
    const skill = await Skill.findById(skillId);
    if (!skill) throw { statusCode: 404, message: 'Skill not found' };
    return skill;
  },

  async updateSkill(skillId, updateData, userId, userRole, ipAddress) {
    const skill = await Skill.findById(skillId);
    if (!skill) throw { statusCode: 404, message: 'Skill not found' };

    // simple ownership/admin check
    const isOwner = skill.createdBy?.toString() === userId?.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(userRole);
    if (!isOwner && !isAdmin) throw { statusCode: 403, message: 'Not authorized' };

    Object.keys(updateData).forEach((k) => {
      skill[k] = updateData[k];
    });

    await skill.save();

    await AuditLog.create({ user: userId, action: 'UPDATE_SKILL', resource: 'Skill', resourceId: skill._id, ipAddress });
    return skill;
  },

  async deleteSkill(skillId, userId, userRole, ipAddress) {
    const skill = await Skill.findById(skillId);
    if (!skill) throw { statusCode: 404, message: 'Skill not found' };

    const isOwner = skill.createdBy?.toString() === userId?.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(userRole);
    if (!isOwner && !isAdmin) throw { statusCode: 403, message: 'Not authorized' };

    await SkillQuestion.deleteMany({ skill: skillId });
    await skill.deleteOne();

    await AuditLog.create({ user: userId, action: 'DELETE_SKILL', resource: 'Skill', resourceId: skillId, ipAddress });

    return { message: 'Skill deleted' };
  },

  async getSkillQuestions(skillId) {
    const skill = await Skill.findById(skillId);
    if (!skill) throw { statusCode: 404, message: 'Skill not found' };
    // Return questions from the skill document
    return skill.questions || [];
  },

  async addSkillQuestion(skillId, payload, userId, ipAddress) {
    const skill = await Skill.findById(skillId);
    if (!skill) throw { statusCode: 404, message: 'Skill not found' };

    const questionType = payload.type || 'mcq';

    // Validation based on question type
    if (questionType === 'mcq' || questionType === 'mcq-coding') {
      if (!payload.questionText || !payload.questionText.trim()) {
        throw { statusCode: 400, message: 'Question text is required for MCQ questions' };
      }
      if (!payload.options || payload.options.length < 2) {
        throw { statusCode: 400, message: 'At least 2 options are required' };
      }
      const hasCorrectAnswer = payload.options.some(opt => opt.isCorrect);
      if (!hasCorrectAnswer) {
        throw { statusCode: 400, message: 'At least one option must be marked as correct' };
      }
    }

    if (questionType === 'mcq-coding') {
      if (!payload.codingContent || !payload.codingContent.trim()) {
        throw { statusCode: 400, message: 'Coding content is required for MCQ-Coding questions' };
      }
    }

    if (questionType === 'content') {
      if (!payload.content || !Array.isArray(payload.content) || payload.content.length === 0) {
        throw { statusCode: 400, message: 'At least one content item is required' };
      }
      const hasValidContent = payload.content.some(item => (item.title && item.title.trim()) || (item.description && item.description.trim()));
      if (!hasValidContent) {
        throw { statusCode: 400, message: 'Content items must have at least a title or description' };
      }
    }

    // Create new question object with all fields
    const newQuestion = {
      type: questionType,
      questionText: payload.questionText || '',
      options: payload.options || [],
      correctAnswer: payload.correctAnswer || '',
      difficultyLevel: payload.difficultyLevel || 'easy',
      explanation: payload.explanation || '',
      codingContent: payload.codingContent || '',
      content: payload.content || [],
      module: payload.module || null,
      createdAt: new Date(),
    };

    // Add question to skill's questions array
    if (!skill.questions) {
      skill.questions = [];
    }
    skill.questions.push(newQuestion);
    await skill.save();

    await AuditLog.create({ user: userId, action: 'CREATE_SKILL_QUESTION', resource: 'Skill', resourceId: skill._id, ipAddress });

    // Return the last question (the one we just added)
    return skill.questions[skill.questions.length - 1];
  },

  async updateQuestion(skillId, questionId, updateData, userId, userRole, ipAddress) {
    const skill = await Skill.findById(skillId);
    if (!skill) throw { statusCode: 404, message: 'Skill not found' };

    const isOwner = skill.createdBy?.toString() === userId?.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(userRole);
    if (!isOwner && !isAdmin) throw { statusCode: 403, message: 'Not authorized' };

    // Find question by _id in the questions array
    const questionIndex = skill.questions.findIndex(q => q._id?.toString() === questionId);
    if (questionIndex === -1) throw { statusCode: 404, message: 'Question not found' };

    // Update question fields - include all new fields (type, codingContent, content)
    Object.keys(updateData).forEach((k) => {
      if (k !== '_id' && k !== 'createdAt') {
        skill.questions[questionIndex][k] = updateData[k];
      }
    });
    
    // Ensure type is set if provided
    if (updateData.type) {
      skill.questions[questionIndex].type = updateData.type;
    }

    await skill.save();

    await AuditLog.create({ user: userId, action: 'UPDATE_SKILL_QUESTION', resource: 'Skill', resourceId: skill._id, ipAddress });
    return skill.questions[questionIndex];
  },

  async deleteQuestion(skillId, questionId, userId, userRole, ipAddress) {
    const skill = await Skill.findById(skillId);
    if (!skill) throw { statusCode: 404, message: 'Skill not found' };

    const isOwner = skill.createdBy?.toString() === userId?.toString();
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(userRole);
    if (!isOwner && !isAdmin) throw { statusCode: 403, message: 'Not authorized' };

    // Find and remove question from array
    const questionIndex = skill.questions.findIndex(q => q._id?.toString() === questionId);
    if (questionIndex === -1) throw { statusCode: 404, message: 'Question not found' };

    skill.questions.splice(questionIndex, 1);
    await skill.save();

    await AuditLog.create({ user: userId, action: 'DELETE_SKILL_QUESTION', resource: 'Skill', resourceId: skill._id, ipAddress });

    return { message: 'Question deleted' };
  },
};

export default skillService;
